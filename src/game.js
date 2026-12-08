// 단어 게임(뜻 맞추기, 짝 맞추기, 빈칸 채우기)에 쓰는 문제 고르기.
import { BUILTIN } from './words.js'
import { allWords, todayKey } from './store.js'

export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 게임에 나올 수 있는 단어: 설정한 난이도 단어 + 내 단어 */
export const eligibleWords = (state) => allWords(state).filter((w) => w.mine || state.settings.levels.includes(w.level))

/** 이미 본 단어(오늘의 단어 포함) */
export function seenIds(state) {
  const ids = new Set(Object.keys(state.stats).filter((id) => state.stats[id].n > 0))
  if (state.daily?.date === todayKey()) state.daily.ids.forEach((id) => ids.add(id))
  return ids
}

/**
 * 문제 단어 n개. scope 'seen'이면 본 단어에서 먼저 고르고 모자라면 나머지에서 채운다. 'all'이면 전체에서 무작위.
 * ok(word)를 통과하는 단어만 쓴다.
 */
export function pickWords(state, n, scope, ok = () => true) {
  const pool = eligibleWords(state).filter(ok)
  const seen = scope === 'seen' ? seenIds(state) : new Set()
  const first = shuffle(pool.filter((w) => seen.has(w.id)))
  const rest = shuffle(pool.filter((w) => !seen.has(w.id)))
  return [...first, ...rest].slice(0, n)
}

// 영어 뜻을 낱말 단위로 ("shop, store" → shop, store). 겹치면 보기로 쓰지 않는다.
const enForms = (en) => new Set(en.toLowerCase().split(/,\s*/).map((f) => f.replace(/\([^)]*\)/g, '').trim()).filter(Boolean))
export const overlaps = (a, b) => {
  const fa = enForms(a)
  for (const f of enForms(b)) if (fa.has(f)) return true
  return false
}
// 한국어가 '-다'로 끝나면(동사·형용사) 보기도 '-다' 낱말로, 아니면 아닌 낱말로 고른다.
const kind = (w) => (w.ko.endsWith('다') ? 'v' : 'n')

/** 뜻 맞추기 보기 4개(정답 포함, 섞음). field는 보기로 보여 줄 칸('en' | 'ja' | 'ko') */
export function choicesFor(word, field, extra = []) {
  const picked = [word]
  const used = new Set([word[field]])
  const fits = (w) =>
    w[field] &&
    !used.has(w[field]) &&
    w.ko !== word.ko &&
    !(word.en && w.en && overlaps(word.en, w.en)) &&
    !(word.ja && w.ja === word.ja) &&
    kind(w) === kind(word)
  const pools = [shuffle(extra), BUILTIN.filter((w) => w.level === word.level), BUILTIN]
  for (const pool of pools) {
    for (let tries = 0; tries < 400 && picked.length < 4 && pool.length; tries++) {
      const w = pool[Math.floor(Math.random() * pool.length)]
      if (fits(w)) {
        picked.push(w)
        used.add(w[field])
      }
    }
    if (picked.length >= 4) break
  }
  return shuffle(picked)
}

// ---- 빈칸 채우기 (영어 예문) ----

let sentencesPromise = null
/** 예문 데이터는 크기가 커서 게임을 열 때 따로 받는다. Map(단어 id → 예문) */
export function loadSentences() {
  sentencesPromise ??= import('./sentences.js')
    .then(({ SENT_RAW }) => {
      const map = new Map()
      for (const line of SENT_RAW.trim().split('\n')) {
        const [id, pos, text, ko] = line.split('\t')
        const m = /^(.*)\{(.+?)\}(.*)$/.exec(text)
        if (!m) continue
        const [, before, answer, after] = m
        // 문장 맨 앞이라 대문자가 된 정답은 보기에서는 소문자로 보여 준다
        const plain = before === '' && /^[A-Z][a-z]/.test(answer) && !/^(I|Korean|English|Japanese|Chinese)\b/.test(answer) ? answer[0].toLowerCase() + answer.slice(1) : answer
        map.set(id, { id, pos, before, answer, plain, after, ko: ko || '' })
      }
      return map
    })
    .catch((e) => {
      sentencesPromise = null
      throw e
    })
  return sentencesPromise
}

/** 빈칸 보기 4개(문자열, 섞음). 같은 품사 예문의 정답에서 고른다. */
export function sentenceChoices(sent, word, sentences, byId) {
  const all = [...sentences.values()]
  const picked = [sent.plain]
  const used = new Set([sent.plain.toLowerCase()])
  // 빈칸 앞이 a/an이면 보기도 거기에 맞는 소리로 시작하는 낱말만 (an ___ → 모음으로 시작하는 답이 티 나지 않게)
  const article = /\b(a|an)\s+$/i.exec(sent.before)?.[1].toLowerCase()
  const vowel = (t) => /^[aeiou]/i.test(t)
  const order = shuffle(all)
  // 1단계: 같은 품사 + 낱말 수(한 낱말/여러 낱말)도 같게. 모자라면 낱말 수, 그다음 품사 조건을 푼다.
  for (const strict of [2, 1, 0]) {
    for (const s of order) {
      if (picked.length >= 4) break
      const w = byId.get(s.id)
      if (!w || used.has(s.plain.toLowerCase()) || w.ko === word.ko) continue
      if (strict >= 1 && s.pos !== sent.pos) continue
      if (strict >= 2 && s.plain.includes(' ') !== sent.plain.includes(' ')) continue
      if (overlaps(word.en, w.en) || overlaps(word.en, s.plain) || overlaps(w.en, sent.plain)) continue
      if (article && vowel(s.plain) !== vowel(sent.plain)) continue
      picked.push(s.plain)
      used.add(s.plain.toLowerCase())
    }
  }
  return shuffle(picked)
}

// ---- 짝 맞추기 ----

// 한 판에 같은 한국어, 같은 답, 뜻이 겹치는 답(shop, store / store)이 같이 나오지 않게. 겹치면 어느 쪽과 이어도 맞는 것처럼 보여서 헷갈린다.
export function uniquePairs(words, lang) {
  const taken = []
  return words.filter((w) => {
    const clash = taken.some((t) =>
      t.ko === w.ko || t[lang] === w[lang] || (lang === 'en' ? overlaps(t.en, w.en) : t.kana && t.kana === w.kana),
    )
    if (!clash) taken.push(w)
    return !clash
  })
}
