// 比对英文原文与中文译文在 Markdown 结构上是否一致。
// 用法: node scripts/check-structure.mjs <英文根目录> <中文根目录>
// 纯机械检查：标题层级、代码块、内联代码、链接、表格行、列表项、frontmatter 键。
// 不判断译文质量，只抓「结构被改坏」这类低级错误。

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const [enRoot, zhRoot] = process.argv.slice(2)
if (!enRoot || !zhRoot) {
  console.error('用法: node scripts/check-structure.mjs <英文根目录> <中文根目录>')
  process.exit(2)
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (entry.endsWith('.md') || entry.endsWith('.yaml')) out.push(path)
  }
  return out
}

function indents(body, pattern) {
  const out = []
  for (const match of body.matchAll(pattern)) out.push(match[1].length)
  return out
}

// 把绝对缩进映射成嵌套层级（0 = 最外层）。中英文之间的整体偏移（如英文 3/1、中文 1/0）
// 渲染等价，不应算差异；真正要抓的是「某一项被错误地缩进成上一项的子项」这种层级错位。
function levels(values) {
  const unique = [...new Set(values)].sort((a, b) => a - b)
  return values.map((v) => unique.indexOf(v))
}

function stripFences(text) {
  const fences = []
  const body = text.replace(/```[\s\S]*?```/g, (block) => {
    fences.push(block)
    return '\u0000FENCE\u0000'
  })
  return { body, fences }
}

function profile(text) {
  const { body, fences } = stripFences(text)
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const fmKeys = frontmatter
    ? frontmatter[1].split(/\r?\n/).map((l) => l.match(/^([A-Za-z][\w-]*):/)).filter(Boolean).map((m) => m[1])
    : []
  const fmName = frontmatter ? (frontmatter[1].match(/^name:\s*(.+)$/m) ?? [])[1]?.trim() : undefined

  return {
    frontmatterKeys: fmKeys,
    name: fmName,
    fences: fences.length,
    headings: (body.match(/^#{1,6} /gm) ?? []).map((h) => h.trimEnd().length - h.trimEnd().replace(/^#+/, '').length),
    h2: (body.match(/^## /gm) ?? []).length,
    inlineCode: (body.match(/`[^`\n]+`/g) ?? []).length,
    links: (body.match(/\]\([^)]*\)/g) ?? []).map((l) => l.slice(2, -1)),
    listItems: (body.match(/^\s*[-*+] /gm) ?? []).length,
    orderedItems: (body.match(/^\s*\d+\. /gm) ?? []).length,
    orderedIndent: levels(indents(body, /^(\s*)\d+\. /gm)),
    listIndent: levels(indents(body, /^(\s*)[-*+] /gm)),
    tableRows: (body.match(/^\s*\|.*\|\s*$/gm) ?? []).length,
    xmlTags: (body.match(/<\/?[a-z][a-z0-9-]*>/gi) ?? []).map((t) => t.toLowerCase()),
  }
}

const problems = []
const compared = []

for (const enPath of walk(enRoot)) {
  const rel = relative(enRoot, enPath)
  const zhPath = join(zhRoot, rel)
  if (!existsSync(zhPath)) {
    problems.push(`${rel}: 中文版缺失`)
    continue
  }
  const en = profile(readFileSync(enPath, 'utf8'))
  const zh = profile(readFileSync(zhPath, 'utf8'))
  compared.push(rel)

  const check = (label, a, b) => {
    const sa = JSON.stringify(a)
    const sb = JSON.stringify(b)
    if (sa !== sb) problems.push(`${rel}: ${label} 不一致\n    英文 ${sa}\n    中文 ${sb}`)
  }

  check('frontmatter 键', en.frontmatterKeys, zh.frontmatterKeys)
  if (en.name !== undefined) check('frontmatter name', en.name, zh.name)
  check('代码块数量', en.fences, zh.fences)
  check('标题层级序列', en.headings, zh.headings)
  check('二级标题数量', en.h2, zh.h2)
  check('内联代码数量', en.inlineCode, zh.inlineCode)
  check('链接目标', en.links, zh.links)
  check('无序列表项数量', en.listItems, zh.listItems)
  check('有序列表项数量', en.orderedItems, zh.orderedItems)
  check('有序列表嵌套层级', en.orderedIndent, zh.orderedIndent)
  check('无序列表嵌套层级', en.listIndent, zh.listIndent)
  check('表格行数量', en.tableRows, zh.tableRows)
  check('XML 标签', en.xmlTags, zh.xmlTags)
}

for (const zhPath of walk(zhRoot)) {
  const rel = relative(zhRoot, zhPath)
  if (!existsSync(join(enRoot, rel))) problems.push(`${rel}: 英文原文里没有这个文件`)
}

console.log(`比对文件数: ${compared.length}`)
if (problems.length) {
  console.error(`\n发现 ${problems.length} 处结构差异:\n`)
  for (const problem of problems) console.error(`- ${problem}`)
  process.exit(1)
}
console.log('\nOK: 所有文件的 Markdown 结构与英文原文一致。')
