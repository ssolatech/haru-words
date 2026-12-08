import { useEffect, useRef, useState } from 'react'
import { toRomaji } from '../romaji.js'
import { canSpeak, speak } from '../speech.js'
import { choicesFor, eligibleWords, loadSentences, pickWords, seenIds, sentenceChoices, shuffle } from '../game.js'

const QUIZ_N = 10
const MATCH_BOARDS = 3
const MATCH_N = 5

const QUIZ_DIRS = {
  'ko-en': { label: '한 → 영', from: 'ko', to: 'en' },
  'ko-ja': { label: '한 → 일', from: 'ko', to: 'ja' },
  'en-ko': { label: '영 → 한', from: 'en', to: 'ko' },
  'ja-ko': { label: '일 → 한', from: 'ja', to: 'ko' },
}

// 단어 게임 화면. 메뉴 → 게임 → 결과.
export default function Games({ state, onOpenWord, onClose }) {
  const [scope, setScope] = useState('seen') // 'seen' 본 단어 먼저 | 'all' 전체
  const [dir, setDir] = useState('ko-en')
  const [matchLang, setMatchLang] = useState('en')
  const [run, setRun] = useState(null) // { game, words, key }
  const [result, setResult] = useState(null) // { run, correct, total, wrong }
  const [sentences, setSentences] = useState(null) // Map | 'error' | null(불러오는 중)

  useEffect(() => {
    document.documentElement.classList.add('locked')
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    loadSentences().then(setSentences, () => setSentences('error'))
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('locked')
    }
  }, [onClose])

  const byId = new Map(eligibleWords(state).map((w) => [w.id, w]))
  const seenCount = [...seenIds(state)].filter((id) => byId.has(id)).length

  const start = (game, words) => {
    if (!words) {
      if (game === 'quiz') {
        const { from, to } = QUIZ_DIRS[dir]
        words = pickWords(state, QUIZ_N, scope, (w) => w[from] && w[to])
      } else if (game === 'match') {
        words = uniquePairs(pickWords(state, MATCH_N * MATCH_BOARDS * 2, scope, (w) => w.ko && w[matchLang]), matchLang).slice(0, MATCH_N * MATCH_BOARDS)
      } else {
        words = pickWords(state, QUIZ_N, scope, (w) => !w.mine && sentences.has(w.id))
      }
    }
    setResult(null)
    setRun({ game, words, dir, matchLang, key: Date.now() })
  }

  const finish = (r) => setResult({ ...r, run })

  const title = result ? '결과' : run ? { quiz: '🎯 뜻 맞추기', match: '🧩 짝 맞추기', fill: '✍️ 빈칸 채우기' }[run.game] : '🎮 단어 게임'

  return (
    <div className="game-screen" role="dialog" aria-modal="true" aria-label={title}>
      <header className="game-head">
        {run ? (
          <button type="button" className="icon-btn" aria-label="게임 목록으로" onClick={() => (setRun(null), setResult(null))}>
            ‹
          </button>
        ) : (
          <span className="icon-btn" aria-hidden />
        )}
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>
          ✕
        </button>
      </header>

      <div className="game-body">
        {result ? (
          <Result
            result={result}
            onRetry={() => start(result.run.game)}
            onRetryWrong={() => start(result.run.game, shuffle(result.wrong))}
            onMenu={() => (setRun(null), setResult(null))}
            onOpenWord={onOpenWord}
          />
        ) : run ? (
          run.words.length < (run.game === 'match' ? MATCH_N : 1) ? (
            <p className="empty muted">문제를 낼 단어가 모자라요. 설정에서 난이도를 더 골라 보세요.</p>
          ) : run.game === 'quiz' ? (
            <Quiz key={run.key} words={run.words} dir={run.dir} pool={[...byId.values()]} onDone={finish} />
          ) : run.game === 'match' ? (
            <Match key={run.key} words={run.words} lang={run.matchLang} onDone={finish} />
          ) : (
            <Fill key={run.key} words={run.words} sentences={sentences} byId={byId} onDone={finish} />
          )
        ) : (
          <div className="game-menu">
            <div className="scope">
              <span className="label">문제 범위</span>
              <div className="row-btns">
                <button type="button" className={`chip ${scope === 'seen' ? 'active' : ''}`} onClick={() => setScope('seen')}>
                  📚 본 단어 먼저 ({seenCount})
                </button>
                <button type="button" className={`chip ${scope === 'all' ? 'active' : ''}`} onClick={() => setScope('all')}>
                  🎲 전체 단어
                </button>
              </div>
              <p className="tiny muted">본 단어가 모자라면 다른 단어로 채워요. 설정의 난이도를 따라요.</p>
            </div>

            <section className="game-card">
              <div className="game-card-head">
                <span className="game-icon">🎯</span>
                <div>
                  <strong>뜻 맞추기</strong>
                  <p className="small muted">보기 4개 중에서 맞는 뜻을 골라요 · {QUIZ_N}문제</p>
                </div>
              </div>
              <div className="row-btns">
                {Object.entries(QUIZ_DIRS).map(([k, d]) => (
                  <button key={k} type="button" className={`chip ${dir === k ? 'active' : ''}`} onClick={() => setDir(k)}>
                    {d.label}
                  </button>
                ))}
              </div>
              <button type="button" className="primary-btn" onClick={() => start('quiz')}>
                시작
              </button>
            </section>

            <section className="game-card">
              <div className="game-card-head">
                <span className="game-icon">🧩</span>
                <div>
                  <strong>짝 맞추기</strong>
                  <p className="small muted">한국어와 짝이 되는 단어를 차례로 눌러요 · {MATCH_N}쌍씩 {MATCH_BOARDS}판</p>
                </div>
              </div>
              <div className="row-btns">
                <button type="button" className={`chip ${matchLang === 'en' ? 'active' : ''}`} onClick={() => setMatchLang('en')}>
                  🇺🇸 영어
                </button>
                <button type="button" className={`chip ${matchLang === 'ja' ? 'active' : ''}`} onClick={() => setMatchLang('ja')}>
                  🇯🇵 일본어
                </button>
              </div>
              <button type="button" className="primary-btn" onClick={() => start('match')}>
                시작
              </button>
            </section>

            <section className="game-card">
              <div className="game-card-head">
                <span className="game-icon">✍️</span>
                <div>
                  <strong>빈칸 채우기</strong>
                  <p className="small muted">영어 예문의 빈칸에 들어갈 단어를 골라요 · {QUIZ_N}문제</p>
                </div>
              </div>
              <button type="button" className="primary-btn" disabled={!(sentences instanceof Map)} onClick={() => start('fill')}>
                {sentences instanceof Map ? '시작' : sentences === 'error' ? '예문을 못 불러왔어요 (인터넷 연결 후 다시)' : '예문 불러오는 중…'}
              </button>
              <p className="tiny muted">예문: Tatoeba (CC BY 2.0 FR)</p>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

// 긴 낱말은 글자를 줄여서 낱말 중간에서 줄이 바뀌지 않게
const longText = (t) => (Math.max(...String(t).split(/[ ,]+/).map((x) => x.length)) > 11 ? ' long' : '')

// 한 판에 같은 한국어·같은 답이 두 번 나오지 않게
function uniquePairs(words, lang) {
  const ko = new Set()
  const ans = new Set()
  return words.filter((w) => {
    if (ko.has(w.ko) || ans.has(w[lang])) return false
    ko.add(w.ko)
    ans.add(w[lang])
    return true
  })
}

function Progress({ idx, total, score }) {
  return (
    <div className="game-progress">
      <div className="bar">
        <span style={{ width: `${(idx / total) * 100}%` }} />
      </div>
      <span className="small muted">
        {Math.min(idx + 1, total)} / {total} · ⭕ {score}
      </span>
    </div>
  )
}

function SpeakBtn({ text, lang }) {
  if (!canSpeak || !text) return null
  return (
    <button type="button" className="speak-btn" aria-label="발음 듣기" onClick={() => speak(text, lang)}>
      🔊
    </button>
  )
}

// 단어의 한 칸(ko/en/ja)을 보여 준다. 일본어는 읽기도 같이.
function Face({ word, field, big }) {
  if (field === 'ja') {
    const read = word.kana && word.kana !== word.ja ? word.kana : ''
    return (
      <span className="face-ja">
        <span lang="ja" className={big ? 'q-ja' : ''}>{word.ja}</span>
        {(read || big) && (
          <span className="q-read">
            {read && <span lang="ja">{read}</span>}
            {read && big && ' · '}
            {big && toRomaji(word.kana || word.ja)}
          </span>
        )}
      </span>
    )
  }
  return <span lang={field === 'en' ? 'en' : undefined}>{word[field]}</span>
}

// 문제를 하나씩 풀고, 맞히면 잠깐 뒤 다음으로, 틀리면 정답을 보여 주고 '다음'을 기다린다.
function useRound(total, onDone) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const wrong = useRef([])
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const next = (sc = score) => {
    clearTimeout(timer.current)
    if (idx + 1 >= total) onDone({ correct: sc, total, wrong: wrong.current })
    else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }
  const answer = (choice, isRight, word, autoNext = true) => {
    if (picked !== null) return
    setPicked(choice)
    const sc = isRight ? score + 1 : score
    if (isRight) setScore(sc)
    else wrong.current.push(word)
    if (isRight && autoNext) timer.current = setTimeout(() => next(sc), 750)
  }
  return { idx, picked, score, answer, next }
}

function Quiz({ words, dir, pool, onDone }) {
  const { from, to } = QUIZ_DIRS[dir]
  const [questions] = useState(() => words.map((w) => ({ word: w, choices: choicesFor(w, to, pool) })))
  const { idx, picked, score, answer, next } = useRound(questions.length, onDone)
  const q = questions[idx]

  return (
    <div className="round">
      <Progress idx={idx} total={questions.length} score={score} />
      <div className="q-card" key={idx}>
        {q.word.emoji && from === 'ko' && <div className="q-emoji">{q.word.emoji}</div>}
        <div className={`q-word ${from}`}>
          <Face word={q.word} field={from} big />
        </div>
        {from !== 'ko' && <SpeakBtn text={from === 'en' ? q.word.en : q.word.kana || q.word.ja} lang={from === 'en' ? 'en-US' : 'ja-JP'} />}
        <p className="small muted">{to === 'ko' ? '한국어 뜻은?' : to === 'en' ? '영어로는?' : '일본어로는?'}</p>
      </div>
      <div className="choices">
        {q.choices.map((c) => {
          const right = c.id === q.word.id
          const state = picked === null ? '' : right ? 'right' : picked === c.id ? 'wrong' : 'faded'
          return (
            <button key={c.id} type="button" className={`choice ${state} ${to}${longText(c[to])}`} onClick={() => answer(c.id, right, q.word)}>
              <Face word={c} field={to} />
            </button>
          )
        })}
      </div>
      {picked !== null && picked !== q.word.id && (
        <button type="button" className="primary-btn next-btn" onClick={() => next()}>
          {idx + 1 >= questions.length ? '결과 보기' : '다음 ›'}
        </button>
      )}
    </div>
  )
}

function Match({ words, lang, onDone }) {
  const boards = Math.floor(words.length / MATCH_N)
  const [board, setBoard] = useState(0)
  const cur = words.slice(board * MATCH_N, board * MATCH_N + MATCH_N)
  const [left, setLeft] = useState(() => shuffle(cur))
  const [right, setRight] = useState(() => shuffle(cur))
  const [sel, setSel] = useState(null) // { side, id }
  const [done, setDone] = useState(() => new Set())
  const [bad, setBad] = useState(null) // [leftId, rightId] 잠깐 빨갛게
  const missed = useRef(new Set())
  const wrongWords = useRef([])

  const tap = (side, w) => {
    if (done.has(w.id) || bad) return
    if (!sel || sel.side === side) {
      setSel({ side, id: w.id })
      if (side === 'r' && lang === 'en' && canSpeak) speak(w.en, 'en-US')
      return
    }
    const a = sel.id
    setSel(null)
    if (a === w.id) {
      const nd = new Set(done).add(w.id)
      setDone(nd)
      if (nd.size === cur.length) {
        setTimeout(() => {
          if (board + 1 >= boards) {
            const total = boards * MATCH_N
            onDone({ correct: total - wrongWords.current.length, total, wrong: wrongWords.current })
          } else {
            const nb = board + 1
            const nxt = words.slice(nb * MATCH_N, nb * MATCH_N + MATCH_N)
            setBoard(nb)
            setLeft(shuffle(nxt))
            setRight(shuffle(nxt))
            setDone(new Set())
          }
        }, 450)
      }
    } else {
      // 틀리면 두 단어 모두 '틀린 단어'로 (한 번만)
      for (const id of [a, w.id]) {
        if (!missed.current.has(id)) {
          missed.current.add(id)
          wrongWords.current.push(cur.find((x) => x.id === id))
        }
      }
      setBad(side === 'l' ? [w.id, a] : [a, w.id])
      setTimeout(() => setBad(null), 500)
    }
  }

  const cls = (side, w) => {
    if (done.has(w.id)) return 'tile done'
    if (bad && bad[side === 'l' ? 0 : 1] === w.id) return 'tile bad'
    if (sel && sel.side === side && sel.id === w.id) return 'tile sel'
    return 'tile'
  }

  return (
    <div className="round">
      <div className="game-progress">
        <div className="bar">
          <span style={{ width: `${((board * MATCH_N + done.size) / (boards * MATCH_N)) * 100}%` }} />
        </div>
        <span className="small muted">
          {board + 1} / {boards}판 · ❌ {wrongWords.current.length}
        </span>
      </div>
      <div className="match" key={board}>
        <div className="match-col">
          {left.map((w) => (
            <button key={w.id} type="button" className={cls('l', w)} onClick={() => tap('l', w)} disabled={done.has(w.id)}>
              {w.ko}
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map((w) => (
            <button key={w.id} type="button" className={`${cls('r', w)} ${lang}${longText(w[lang])}`} onClick={() => tap('r', w)} disabled={done.has(w.id)}>
              <Face word={w} field={lang} />
            </button>
          ))}
        </div>
      </div>
      <p className="small muted center">왼쪽 한국어와 오른쪽 {lang === 'en' ? '영어' : '일본어'}를 차례로 눌러 짝을 지어요.</p>
    </div>
  )
}

function Fill({ words, sentences, byId, onDone }) {
  const [questions] = useState(() =>
    words.map((w) => {
      const s = sentences.get(w.id)
      return { word: w, s, choices: sentenceChoices(s, w, sentences, byId) }
    }),
  )
  const { idx, picked, score, answer, next } = useRound(questions.length, onDone)
  const { word, s, choices } = questions[idx]
  const full = s.before + s.answer + s.after

  return (
    <div className="round">
      <Progress idx={idx} total={questions.length} score={score} />
      <div className="q-card fill" key={idx}>
        <p className="sentence" lang="en">
          {s.before}
          <span className={`blank ${picked === null ? '' : picked === s.plain ? 'right' : 'wrong'}`}>{picked === null ? ' '.repeat(Math.max(6, s.answer.length + 2)) : s.answer}</span>
          {s.after}
        </p>
        <p className="hint">
          💡 {word.emoji && <span aria-hidden>{word.emoji} </span>}
          {word.ko}
        </p>
        {picked !== null && (
          <div className="after">
            {s.ko && <p className="small muted">🇰🇷 {s.ko}</p>}
            <SpeakBtn text={full} lang="en-US" />
          </div>
        )}
      </div>
      <div className="choices">
        {choices.map((c) => {
          const right = c === s.plain
          const st = picked === null ? '' : right ? 'right' : picked === c ? 'wrong' : 'faded'
          return (
            <button key={c} type="button" className={`choice en ${st}${longText(c)}`} lang="en" onClick={() => answer(c, right, word, false)}>
              {c}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <button type="button" className="primary-btn next-btn" onClick={() => next()}>
          {idx + 1 >= questions.length ? '결과 보기' : '다음 ›'}
        </button>
      )}
    </div>
  )
}

function Result({ result, onRetry, onRetryWrong, onMenu, onOpenWord }) {
  const { correct, total, wrong } = result
  const pct = total ? correct / total : 0
  const icon = pct === 1 ? '🏆' : pct >= 0.7 ? '🎉' : pct >= 0.4 ? '💪' : '🌱'
  const msg = pct === 1 ? '완벽해요!' : pct >= 0.7 ? '잘했어요!' : pct >= 0.4 ? '조금만 더!' : '다시 해 봐요'
  const uniq = wrong.filter((w, i) => wrong.findIndex((x) => x.id === w.id) === i)
  return (
    <div className="result">
      <div className="result-icon">{icon}</div>
      <p className="end-title">{msg}</p>
      <p className="muted">
        {total}문제 중 <strong className="score">{correct}</strong>개 맞혔어요
      </p>
      {uniq.length > 0 && (
        <section className="wrong-list">
          <h3 className="small muted">틀린 단어 · 눌러서 다시 보기</h3>
          <div className="today">
            {uniq.map((w) => (
              <button key={w.id} type="button" className="today-chip" onClick={() => onOpenWord(w)}>
                {w.emoji && <span aria-hidden>{w.emoji}</span>} {w.ko}
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="result-btns">
        {uniq.length >= (result.run.game === 'match' ? MATCH_N : 1) && (
          <button type="button" className="primary-btn" onClick={onRetryWrong}>
            틀린 단어로 다시
          </button>
        )}
        <button type="button" className="primary-btn" onClick={onRetry}>
          새 문제로 다시
        </button>
        <button type="button" className="chip" onClick={onMenu}>
          게임 목록
        </button>
      </div>
    </div>
  )
}
