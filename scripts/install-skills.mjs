// 把仓库里的技能安装到用户级 ~/.dsh/skills，或从中卸载。
// 用法:
//   node scripts/install-skills.mjs            安装（复制），并应用中文菜单显示名
//   node scripts/install-skills.mjs --uninstall 卸载本仓库安装的技能
//   node scripts/install-skills.mjs --target <dir> 指定目标目录
//   node scripts/install-skills.mjs --skip-ui-labels 不改 DSH 客户端菜单显示名
//   node scripts/install-skills.mjs --dsh-dir <dir> 指定 DSH 安装目录（默认读 DSH_INSTALL_DIR）
//
// 只复制本仓库 .dsh/skills 下的技能目录，不触碰目标目录里的其他内容；
// 默认另外把中文菜单显示名写入本机 DSH 客户端（--skip-ui-labels 可跳过）。

import { cpSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { applySkillLabels } from './apply-skill-labels.mjs'

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const source = join(repoRoot, '.dsh', 'skills')

const args = process.argv.slice(2)
const uninstall = args.includes('--uninstall')
const skipUiLabels = args.includes('--skip-ui-labels')
const dshDirFlag = args.indexOf('--dsh-dir')
const dshDir = dshDirFlag >= 0 ? args[dshDirFlag + 1] : undefined
const targetFlag = args.indexOf('--target')
const target = targetFlag >= 0 && args[targetFlag + 1]
  ? args[targetFlag + 1]
  : join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'skills')

if (dshDirFlag >= 0 && !dshDir) {
  console.error('--dsh-dir 需要一个目录')
  process.exit(1)
}

if (!existsSync(source)) {
  console.error(`找不到源目录: ${source}`)
  process.exit(1)
}

const names = readdirSync(source).filter((entry) => {
  if (entry.startsWith('_') || entry.startsWith('.')) return false
  return statSync(join(source, entry)).isDirectory()
})

if (uninstall) {
  let removed = 0
  for (const name of names) {
    const dest = join(target, name)
    if (existsSync(dest)) {
      rmSync(dest, { recursive: true, force: true })
      console.log(`已卸载 ${name}`)
      removed += 1
    }
  }
  console.log(`\n共卸载 ${removed} 个技能，目标目录: ${target}`)
  process.exit(0)
}

if (!existsSync(target)) {
  console.log(`目标目录不存在，将创建: ${target}`)
}

let installed = 0
for (const name of names) {
  const from = join(source, name)
  const to = join(target, name)
  cpSync(from, to, { recursive: true, force: true })
  console.log(`已安装 ${name} -> ${to}`)
  installed += 1
}

console.log(`\n共安装 ${installed} 个技能到 ${target}`)
console.log('DSH 会监听技能目录，新技能在下一次目录刷新后可用。')

if (skipUiLabels) {
  console.log('已跳过中文菜单显示名。')
} else {
  const result = applySkillLabels({ dshDir })
  if (result.ok) {
    console.log(
      `\n中文菜单显示名已应用到 DSH 客户端（${result.changed ? '已更新' : '无需更新'}）: ${result.clientPath}`,
    )
    if (result.changed) console.log('刷新 DSH 页面后生效；如果菜单仍显示英文，请重启 DSH。')
  } else {
    console.error(`\n中文菜单显示名未应用: ${result.message}`)
    console.error('请在 DSH 会话中运行，或加 --dsh-dir <DSH_INSTALL_DIR>；不需要时加 --skip-ui-labels。')
    process.exitCode = 1
  }
}
