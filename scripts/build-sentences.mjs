// 빈칸 채우기 게임용 영어 예문을 만든다. 단어마다 Tatoeba 예문 1개를 고른다.
// 사용법: node scripts/build-sentences.mjs <eng_sentences.tsv> <kor_sentences.tsv> <eng-kor_links.tsv> <levels.json> src/sentences.js
//   Tatoeba 파일: https://downloads.tatoeba.org/exports/per_language/ (eng/eng_sentences.tsv.bz2, kor/kor_sentences.tsv.bz2, eng/eng-kor_links.tsv.bz2)
//   levels.json: 한국어기초사전 초급·중급 목록(build-dict.mjs와 같은 것). 품사를 알아내는 데만 쓴다.
// 고치기: scripts/sentence-fixes.tsv 한 줄 = '단어 id<TAB>DROP'(예문 빼기) 또는 '단어 id<TAB>BAN<TAB>Tatoeba 문장 번호'(그 문장 말고 다른 문장)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const [engPath, korPath, linkPath, levelsPath, outPath] = process.argv.slice(2)
if (!outPath) throw new Error('인자가 모자라요')

const { BUILTIN } = await import(pathToFileURL(resolve('src/words.js')).href)

// ---- 품사: n 명사류, v 동사, a 형용사, r 부사 ----
const POS_CLASS = { 명사: 'n', 대명사: 'n', 수사: 'n', 동사: 'v', 형용사: 'a', 부사: 'r' }
const posOf = new Map()
for (const o of JSON.parse(readFileSync(levelsPath, 'utf8'))) {
  const c = POS_CLASS[o['품사']]
  if (c && !posOf.has(o['표제어'])) posOf.set(o['표제어'], c)
}
const guessPos = (ko) => posOf.get(ko) || (ko.endsWith('다') ? 'v' : 'n')

// ---- 고치기 ----
const drop = new Set()
const ban = new Map()
const fixPath = 'scripts/sentence-fixes.tsv'
if (existsSync(fixPath)) {
  for (const line of readFileSync(fixPath, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue
    const [id, op, sid] = line.split('\t')
    if (op === 'DROP') drop.add(id)
    else if (op === 'BAN') (ban.get(id) || ban.set(id, new Set()).get(id)).add(sid)
  }
}

// ---- 한국어 번역 ----
const kor = new Map()
for (const line of readFileSync(korPath, 'utf8').split('\n')) {
  const [id, , text] = line.split('\t')
  if (text) kor.set(id, text.trim())
}
const engKo = new Map()
for (const line of readFileSync(linkPath, 'utf8').split('\n')) {
  const [e, k] = line.trim().split('\t')
  if (k && kor.has(k) && !engKo.has(e)) engKo.set(e, kor.get(k))
}

// ---- 영어 문장 ----
const BAD = /\b(sex|sexy|fuck\w*|shit\w*|damn|bitch|ass|asshole|bastard|dick|penis|vagina|naked|nude|porn\w*|rape\w*|suicide|kill(ed|s|ing)?|murder\w*|drugs?|gun|guns|nazi\w*|hitler|slave\w*|stupid|idiot|god|jesus|bible|allah|muslim|christian\w*|jew\w*|racist|whore|gay|lesbian|condom|whisky|whiskey|vodka|corpse|bomb|terroris\w*|layla|sami|fadil|dania|salima|yanni|skura|ziri|rima|mennad|claudio|rodrigo|martino|yidir|tanina|taninna|sonia|baya|nuja|ali)\b/i
const OK = /^[A-Z][A-Za-z0-9 ,'?.!-]+[.?!]$/
const sents = [] // { id, text, toks }
const freq = new Map()
for (const line of readFileSync(engPath, 'utf8').split('\n')) {
  const t1 = line.indexOf('\t')
  const t2 = line.indexOf('\t', t1 + 1)
  const id = line.slice(0, t1)
  const text = line.slice(t2 + 1).trim()
  const toks = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)
  if (!toks) continue
  for (const t of toks) freq.set(t, (freq.get(t) || 0) + 1)
  if (text.length < 14 || text.length > 70 || !OK.test(text) || toks.length < 4 || toks.length > 12) continue
  if (BAD.test(text) || /\b[A-Z]{2,}\b/.test(text.slice(1))) continue
  sents.push({ id, text, toks })
}
const rank = new Map([...freq.entries()].sort((a, b) => b[1] - a[1]).map(([t], i) => [t, i + 1]))
const byTok = new Map()
sents.forEach((s, i) => {
  for (const t of new Set(s.toks)) (byTok.get(t) || byTok.set(t, []).get(t)).push(i)
})
console.log('sentences usable', sents.length, 'with ko', sents.filter((s) => engKo.has(s.id)).length)

// ---- 단어마다 문장 고르기 ----
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const SKIP_FORM = new Set(['i', 'a', 'an', 'the', 'to', 'be', 'do', 'it'])
function formsOf(en) {
  return en
    .split(/,\s*/)
    .map((f) => f.replace(/\([^)]*\)/g, '').trim())
    .filter((f) => /^[a-z][a-z' -]*[a-z]$/i.test(f) && f.split(' ').length <= 3 && !SKIP_FORM.has(f.toLowerCase()))
}
const koStem = (ko) => (ko.endsWith('하다') ? ko.slice(0, -2) : ko.endsWith('다') && ko.length > 2 ? ko.slice(0, -1) : ko.endsWith('다') ? ko.slice(0, 1) : ko)

const used = new Set()
const out = []
let nWords = 0
for (const w of BUILTIN) {
  if (!w.en) continue
  nWords++
  const banned = ban.get(w.id) || new Set()
  const stem = koStem(w.ko)
  let best = null
  formsOf(w.en).forEach((form, fi) => {
    const ftoks = form.toLowerCase().split(/[ -]/)
    const re = new RegExp(`(^|[^A-Za-z'-])(${esc(form)})(?=$|[^A-Za-z'-])`, 'gi')
    const cand = byTok.get(ftoks[0]) || []
    for (const i of cand.length > 6000 ? cand.slice(0, 6000) : cand) {
      const s = sents[i]
      if (used.has(s.id) || banned.has(s.id)) continue
      const hits = s.text.match(re)
      if (!hits || hits.length !== 1) continue
      const others = s.toks.filter((t) => !ftoks.includes(t))
      const hard = Math.max(0, ...others.map((t) => rank.get(t) || 1e6))
      if (hard > 6000) continue
      const ko = engKo.get(s.id) || ''
      let score = -hard / 1500 - Math.abs(s.text.length - 38) / 18 - fi * 1.5
      if (ko) score += 2
      if (ko && stem && ko.includes(stem)) score += 5
      if (/^(Tom|Mary)\b/.test(s.text)) score -= 0.5
      if (!best || score > best.score) best = { score, s, ko, form }
    }
  })
  if (!best) continue
  used.add(best.s.id)
  if (drop.has(w.id)) continue // 뺀 단어도 문장은 차지해 둔다(다른 단어의 예문이 바뀌지 않게)
  const re = new RegExp(`(^|[^A-Za-z'-])(${esc(best.form)})(?=$|[^A-Za-z'-])`, 'i')
  const marked = best.s.text.replace(re, (_, pre, word) => `${pre}{${word}}`)
  out.push([w.id, guessPos(w.ko), marked, best.ko.replace(/[\t\n|`$\\]/g, ' '), best.s.id].join('\t'))
}
console.log('words', nWords, 'with sentence', out.length)

const header = `// 자동 생성 파일 (scripts/build-sentences.mjs) — 손으로 고치지 마세요.
// 영어 예문 출처: Tatoeba (https://tatoeba.org), CC BY 2.0 FR. 한국어 번역도 Tatoeba.
// 한 줄 = 단어 id<TAB>품사(n 명사, v 동사, a 형용사, r 부사)<TAB>예문({ }가 빈칸)<TAB>한국어 번역(없으면 빈칸)<TAB>Tatoeba 문장 번호
`
const body = out.join('\n').replace(/[`$\\]/g, '')
writeFileSync(outPath, `${header}export const SENT_RAW = \`\n${body}\n\`\n`)
