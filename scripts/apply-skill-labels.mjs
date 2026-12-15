// 把 scripts/skill-labels.json 里的中文显示名写入本机 DSH 的 / 菜单客户端。
// DSH 的 skill id 必须是 kebab-case 英文；这里只改菜单显示名，命令 id 不变。
//
// 用法:
//   node scripts/apply-skill-labels.mjs [--dsh-dir <dir>]
// 不传 --dsh-dir 时使用 DSH_INSTALL_DIR（DSH 会话里会自动设置）。

import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const defaultLabelsPath = join(repoRoot, 'scripts', 'skill-labels.json')
const CLIENT_PACKAGE = '@deepseek-ai/dsh-client-ui-skill'
const LABEL_BLOCK_START = '/* dsh-dev-skills:skill-labels:start */'
const LABEL_BLOCK_END = '/* dsh-dev-skills:skill-labels:end */'

function fail(code, message) {
  return { ok: false, code, message }
}

export function loadSkillLabels(labelsPath = defaultLabelsPath) {
  const raw = readFileSync(labelsPath, 'utf8')
  const parsed = JSON.parse(raw)
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${labelsPath} 不是 JSON 对象`)
  }
  const labels = {}
  for (const [name, label] of Object.entries(parsed)) {
    if (typeof label !== 'string' || label.trim() === '') {
      throw new Error(`${labelsPath}: ${name} 的显示名必须是非空字符串`)
    }
    labels[name] = label.trim()
  }
  return labels
}

function isClientPackage(dir) {
  if (!existsSync(join(dir, 'lib', 'client.js'))) return false
  const pkgPath = join(dir, 'package.json')
  if (!existsSync(pkgPath)) return false
  try {
    return JSON.parse(readFileSync(pkgPath, 'utf8')).name === CLIENT_PACKAGE
  } catch {
    return false
  }
}

function resolveClientPackage(dshDir) {
  const candidates = [
    dshDir,
    resolve(dshDir, 'dsh-client-ui-skill'),
    resolve(dshDir, '@deepseek-ai', 'dsh-client-ui-skill'),
    resolve(dshDir, '..', 'dsh-client-ui-skill'),
    resolve(dshDir, 'node_modules', '@deepseek-ai', 'dsh-client-ui-skill'),
    resolve(dshDir, '..', '..', 'node_modules', '@deepseek-ai', 'dsh-client-ui-skill'),
  ]
  for (const dir of candidates) {
    if (isClientPackage(dir)) return dir
  }
  // 某些安装布局下包不是同级目录，交给 Node 的包解析兜底。
  try {
    const require = createRequire(join(dshDir, 'package.json'))
    let dir = dirname(require.resolve(CLIENT_PACKAGE))
    for (let i = 0; i < 5; i += 1) {
      if (isClientPackage(dir)) return dir
      const parent = dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  } catch {
    // 找不到就按调用方给的路径报错。
  }
  return undefined
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function labelBlock(labels) {
  return `${LABEL_BLOCK_START}const SKILL_LABELS=${JSON.stringify(labels)};${LABEL_BLOCK_END}`
}

function addLabelBlock(clientJs, labels) {
  const block = labelBlock(labels)
  const marked = new RegExp(
    `${escapeRegExp(LABEL_BLOCK_START)}[\\s\\S]*?${escapeRegExp(LABEL_BLOCK_END)}`,
  )
  if (marked.test(clientJs)) return clientJs.replace(marked, () => block)

  // 兼容旧版手工补丁（没有 marker 的 SKILL_LABELS 常量）。
  const legacyMapping = /const SKILL_LABELS=\{[\s\S]*?\};/
  if (legacyMapping.test(clientJs)) return clientJs.replace(legacyMapping, () => block)

  const sourceDecl = /const source\s*=\s*\{/.exec(clientJs)
  if (sourceDecl) {
    return clientJs.slice(0, sourceDecl.index) + block + clientJs.slice(sourceDecl.index)
  }

  throw new Error('找不到 DSH 技能菜单源码插入点')
}

function addLabelProperty(clientJs) {
  if (clientJs.includes('label:SKILL_LABELS[skill.name]')) return clientJs
  const candidate = /(name:\s*skill\.name)\s*,\s*(description\s*:)/
  if (candidate.test(clientJs)) {
    return clientJs.replace(
      candidate,
      '$1,label:SKILL_LABELS[skill.name]??skill.name,$2',
    )
  }
  throw new Error('找不到 DSH 技能菜单候选项构造代码')
}

function checkSyntax(source) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-skill-labels-'))
  try {
    const file = join(dir, 'client.mjs')
    writeFileSync(file, source, 'utf8')
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' })
  } catch (error) {
    const stderr = error.stderr?.toString().trim()
    const detail = stderr || error.message
    throw new Error(`DSH 客户端补丁语法检查失败: ${detail}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export function applySkillLabels({ dshDir, labelsPath } = {}) {
  let labels
  try {
    labels = loadSkillLabels(labelsPath)
  } catch (error) {
    return fail('labels-error', error.message)
  }

  const requestedDir = dshDir ?? process.env.DSH_INSTALL_DIR
  if (!requestedDir) {
    return fail(
      'dsh-dir-missing',
      '未找到 DSH 安装目录。请在 DSH 会话中运行，或加 --dsh-dir <DSH_INSTALL_DIR>。',
    )
  }

  const clientPackage = resolveClientPackage(resolve(requestedDir))
  if (!clientPackage) {
    return fail(
      'client-not-found',
      `在 ${requestedDir} 下找不到 ${CLIENT_PACKAGE}；请把 --dsh-dir 指向 DSH 安装目录（@deepseek-ai/dsh）。`,
    )
  }

  const clientPath = join(clientPackage, 'lib', 'client.js')
  let original
  try {
    original = readFileSync(clientPath, 'utf8')
  } catch (error) {
    return fail('read-failed', `读取 ${clientPath} 失败: ${error.message}`)
  }

  let patched
  try {
    patched = addLabelBlock(original, labels)
    patched = addLabelProperty(patched)
    if (patched !== original) checkSyntax(patched)
  } catch (error) {
    return fail('patch-failed', error.message)
  }

  if (patched === original) {
    return { ok: true, changed: false, clientPath, dshDir: resolve(requestedDir) }
  }

  try {
    writeFileSync(clientPath, patched, 'utf8')
  } catch (error) {
    return fail('write-failed', `写入 ${clientPath} 失败: ${error.message}`)
  }
  return { ok: true, changed: true, clientPath, dshDir: resolve(requestedDir) }
}

function printUsage() {
  console.log('用法: node scripts/apply-skill-labels.mjs [--dsh-dir <DSH_INSTALL_DIR>]')
  console.log('DSH_INSTALL_DIR 是 DSH 安装目录（.../node_modules/@deepseek-ai/dsh）；DSH 会话中会自动设置。')
}

function runCli() {
  const args = process.argv.slice(2)
  if (args.includes('--help') || args.includes('-h')) {
    printUsage()
    return
  }
  const dshDirFlag = args.indexOf('--dsh-dir')
  const dshDir = dshDirFlag >= 0 ? args[dshDirFlag + 1] : undefined
  if (dshDirFlag >= 0 && !dshDir) {
    console.error('--dsh-dir 需要一个目录')
    process.exitCode = 1
    return
  }
  const result = applySkillLabels({ dshDir })
  if (result.ok) {
    console.log(
      `中文菜单显示名已应用到 DSH 客户端（${result.changed ? '已更新' : '无需更新'}）: ${result.clientPath}`,
    )
    return
  }
  console.error(`中文菜单显示名未应用: ${result.message}`)
  printUsage()
  process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli()
}
