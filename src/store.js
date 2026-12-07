// 폰(브라우저 localStorage)에 저장하는 것: 내가 추가한 단어, 단어별로 본 횟수, 오늘의 단어, 설정.
// 기본 단어는 코드(words.js)에 들어 있고 저장하지 않는다. 어디로도 보내지 않는다.
import { BUILTIN } from './words.js'
import { isKana } from './romaji.js'

const KEY = 'haru-words'
export const MAX_DAILY = 20
export const LIMITS = { ko: 40, en: 60, ja: 40, kana: 40, emoji: 16 }
const MAX_MINE = 2000

export const DEFAULT_SETTINGS = { popup: true, dailyCount: 5, quiz: true }

export const emptyState = () => ({ mine: [], stats: {}, daily: null, settings: { ...DEFAULT_SETTINGS } })

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)

/** 저장된 데이터를 믿지 않고 모양을 검사해서 깨끗하게 만든다. */
export function sanitize(raw) {
  const s = emptyState()
  if (!raw || typeof raw !== 'object') return s
  const seen = new Set()
  for (const w of Array.isArray(raw.mine) ? raw.mine.slice(0, MAX_MINE) : []) {
    if (!w || typeof w.id !== 'string' || !/^m:[\w-]{1,64}$/.test(w.id) || seen.has(w.id)) continue
    const word = cleanWord(w)
    if (!word) continue
    seen.add(w.id)
    s.mine.push({ ...word, id: w.id, mine: true, createdAt: num(w.createdAt) })
  }
  if (raw.stats && typeof raw.stats === 'object') {
    for (const [id, v] of Object.entries(raw.stats)) {
      if (typeof id === 'string' && id.length <= 80 && v && typeof v === 'object') s.stats[id] = { n: num(v.n), last: num(v.last) }
    }
  }
  const d = raw.daily
  if (d && typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Array.isArray(d.ids)) {
    s.daily = { date: d.date, ids: d.ids.filter((x) => typeof x === 'string').slice(0, MAX_DAILY) }
  }
  const st = raw.settings && typeof raw.settings === 'object' ? raw.settings : {}
  s.settings = {
    popup: st.popup !== false,
    quiz: st.quiz !== false,
    dailyCount: Number.isInteger(st.dailyCount) && st.dailyCount >= 1 && st.dailyCount <= MAX_DAILY ? st.dailyCount : DEFAULT_SETTINGS.dailyCount,
  }
  return s
}

/** 단어 입력값 검사. 한국어는 꼭 있어야 하고, 영어나 일본어 중 하나는 있어야 한다. 잘못되면 null */
export function cleanWord(w) {
  const word = {
    emoji: str(w.emoji, LIMITS.emoji) || '📝',
    ko: str(w.ko, LIMITS.ko),
    en: str(w.en, LIMITS.en),
    ja: str(w.ja, LIMITS.ja),
    kana: str(w.kana, LIMITS.kana),
  }
  if (!word.kana && word.ja && isKana(word.ja)) word.kana = word.ja // 가나로만 쓴 일본어는 읽기도 같다
  if (word.kana && !isKana(word.kana)) word.kana = ''
  if (!word.ko || !(word.en || word.ja)) return null
  return word
}

export function loadState() {
  try {
    return sanitize(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return emptyState()
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export const allWords = (state) => [...BUILTIN, ...state.mine]

// ---- 오늘의 단어 ----

/** 이 폰 시간 기준 오늘 'YYYY-MM-DD' */
export function todayKey(now = Date.now()) {
  const d = new Date(now)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * 오늘의 단어 { date, ids }. 오늘 이미 골랐으면 그대로 쓴다(지운 단어는 빼고, 개수 설정이 바뀌었으면 맞춘다).
 * 새로 고를 때는 덜 본 단어부터 고르고, 본 횟수가 같으면 무작위로 고른다. 그래서 모든 단어가 골고루 나온다.
 */
export function dailyWords(state, now = Date.now()) {
  const date = todayKey(now)
  const words = allWords(state)
  const valid = new Set(words.map((w) => w.id))
  const count = state.settings.dailyCount
  const ids = state.daily?.date === date ? state.daily.ids.filter((id) => valid.has(id)).slice(0, count) : []
  if (ids.length < count) {
    const taken = new Set(ids)
    const rest = words.filter((w) => !taken.has(w.id)).map((w) => ({ id: w.id, n: state.stats[w.id]?.n ?? 0, r: Math.random() }))
    rest.sort((a, b) => a.n - b.n || a.r - b.r)
    ids.push(...rest.slice(0, count - ids.length).map((w) => w.id))
  }
  return { date, ids }
}

export const sameDaily = (a, b) => Boolean(a && b && a.date === b.date && a.ids.join() === b.ids.join())
