// 校验 dsh-dev-skills 仓库里的技能。
// 用法: node scripts/validate-skills.mjs [repoRoot]
// 默认仓库根目录是本脚本上一级目录。只依赖 Node 内置模块。

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = process.argv[2] ?? dirname(dirname(fileURLToPath(import.meta.url)))
const skillsRoot = join(repoRoot, '.dsh', 'skills')
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ALLOWED = new Set(['name', 'description', 'whenToUse', 'metadata', 'disable-model-invocation', 'user-invocable'])
const BOOL = new Set(['true', 'false', 'yes', 'no', 'on', 'off', '1', '0'])
const MAX_DESCRIPTION = 500
const SUMMARY_TARGET = 24

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return null
  const data = {}
  for (const raw of match[1].split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const at = line.indexOf(':')
    if (at < 1) return { error: `frontmatter 行无法解析: ${raw}` }
    const key = line.slice(0, at).trim()
    let value = line.slice(at + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    data[key] = value
  }
  return { data, body: text.slice(match[0].length) }
}

function asBool(value, key, problems, where, fallback) {
  if (value === undefined) return fallback
  const normalized = String(value).toLowerCase()
  if (!BOOL.has(normalized)) {
    problems.push(`${where}: ${key} 必须是布尔值，实际是 ${JSON.stringify(value)}`)
    return fallback
  }
  return ['true', 'yes', 'on', '1'].includes(normalized)
}

const problems = []
const notes = []
const skills = []

if (!existsSync(skillsRoot)) {
  console.error(`找不到技能目录: ${skillsRoot}`)
  process.exit(1)
}

for (const entry of readdirSync(skillsRoot).sort()) {
  if (entry.startsWith('_') || entry.startsWith('.')) continue
  const path = join(skillsRoot, entry)
  if (!statSync(path).isDirectory()) continue
  const file = join(path, 'SKILL.md')
  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    problems.push(`${entry}: 缺少 SKILL.md`)
    continue
  }
  const parsed = parseFrontmatter(text)
  if (parsed === null) {
    problems.push(`${entry}: 没有 frontmatter 块`)
    continue
  }
  if (parsed.error) {
    problems.push(`${entry}: ${parsed.error}`)
    continue
  }
  const { data, body } = parsed
  for (const key of Object.keys(data)) {
    // DSH 只读 name / description / whenToUse / metadata / disable-model-invocation / user-invocable，
    // 其他键会被忽略而不是报错。上游原样文件可能带别的 harness 的键，这里只提示，不算失败。
    if (!ALLOWED.has(key)) notes.push(`${entry}: DSH 会忽略 frontmatter 键 ${key}`)
  }
  const name = data.name
  if (!name) problems.push(`${entry}: 缺少 name`)
  else if (!NAME_RE.test(name)) problems.push(`${entry}: name 不是 kebab-case: ${name}`)
  else if (name !== entry) problems.push(`${entry}: name ${name} 与目录名不一致`)
  const description = data.description ?? ''
  if (!description.trim()) problems.push(`${entry}: 缺少 description`)
  else if (description.length > MAX_DESCRIPTION) {
    problems.push(`${entry}: description 有 ${description.length} 字符，超过 ${MAX_DESCRIPTION}`)
  } else if (description.length > SUMMARY_TARGET) {
    notes.push(`${entry}: description 有 ${description.length} 字符，摘要建议控制在 20 字符左右`)
  }
  if (!body.trim()) problems.push(`${entry}: 正文为空`)
  const modelInvocable = !asBool(data['disable-model-invocation'], 'disable-model-invocation', problems, entry, false)
  const userInvocable = asBool(data['user-invocable'], 'user-invocable', problems, entry, true)
  if (!modelInvocable && !userInvocable) problems.push(`${entry}: 两个调用入口都被关掉了`)
  skills.push({ name: entry, modelInvocable, userInvocable, description })
}

// README 必须列出每个技能，否则目录和文档会漂移。
const readmePath = join(repoRoot, 'README.md')
if (existsSync(readmePath)) {
  const readme = readFileSync(readmePath, 'utf8')
  for (const skill of skills) {
    if (!readme.includes(`\`${skill.name}\``)) problems.push(`README.md: 没有列出 ${skill.name}`)
  }
} else {
  problems.push('README.md 不存在')
}

// 菜单技能必须有中文显示名；安装脚本会把这份映射写入 DSH 客户端。
const labelsPath = join(repoRoot, 'scripts', 'skill-labels.json')
if (!existsSync(labelsPath)) {
  problems.push('scripts/skill-labels.json 不存在')
} else {
  let labels
  try {
    labels = JSON.parse(readFileSync(labelsPath, 'utf8'))
  } catch (error) {
    problems.push(`scripts/skill-labels.json 解析失败: ${error.message}`)
  }
  if (labels !== undefined && (labels === null || typeof labels !== 'object' || Array.isArray(labels))) {
    problems.push('scripts/skill-labels.json 必须是 JSON 对象')
    labels = undefined
  }
  if (labels !== undefined) {
    for (const skill of skills.filter((s) => s.userInvocable)) {
      if (typeof labels[skill.name] !== 'string' || labels[skill.name].trim() === '') {
        problems.push(`scripts/skill-labels.json: 缺少 ${skill.name} 的中文显示名`)
      }
    }
    for (const key of Object.keys(labels)) {
      if (!skills.some((s) => s.name === key)) {
        notes.push(`scripts/skill-labels.json: ${key} 不是当前技能`)
      }
    }
  }
}

const model = skills.filter((s) => s.modelInvocable).map((s) => s.name)
const user = skills.filter((s) => s.userInvocable).map((s) => s.name)

console.log(`仓库: ${repoRoot}`)
console.log(`技能数: ${skills.length}`)
console.log(`模型可触发: ${model.join(', ') || '(无)'}`)
console.log(`用户菜单可触发 (${user.length}): ${user.join(', ') || '(无)'}`)
console.log(`仅用户触发: ${user.filter((n) => !model.includes(n)).join(', ') || '(无)'}`)

if (notes.length) {
  console.log(`\n提示 ${notes.length} 条（不影响加载）:`)
  for (const note of notes) console.log(`- ${note}`)
}

if (problems.length) {
  console.error(`\n发现 ${problems.length} 个问题:`)
  for (const problem of problems) console.error(`- ${problem}`)
  process.exit(1)
}

console.log('\nOK: frontmatter、命名、描述长度、调用策略、README 索引全部一致。')
