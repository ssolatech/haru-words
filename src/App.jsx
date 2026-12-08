import { useCallback, useEffect, useRef, useState } from 'react'
import Popup from './components/Popup.jsx'
import WordList from './components/WordList.jsx'
import WordForm from './components/WordForm.jsx'
import Settings from './components/Settings.jsx'
import Games from './components/Games.jsx'
import { alertDialog } from './components/Dialog.jsx'
import { BUILTIN_SORTED } from './words.js'
import { allWords, dailyWords, loadState, sameDaily, saveState, todayKey } from './store.js'

const AWAY_MS = 60_000 // 이만큼 넘게 다른 앱에 있다가 돌아오면 오늘의 단어를 다시 띄운다

export default function App() {
  const [state, setState] = useState(loadState)
  const [popup, setPopup] = useState(null) // { words, title, key }
  const [editing, setEditing] = useState(null) // null | 'new' | word
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [gameOpen, setGameOpen] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    try {
      saveState(state)
      setSaveError('')
    } catch {
      setSaveError('폰에 저장하지 못했어요. 저장 공간을 확인해 주세요.')
    }
  }, [state])

  const words = allWords(state)
  const byId = new Map(words.map((w) => [w.id, w]))

  // 오늘의 단어를 정해서(처음이면 고르고 저장) 띄운다
  const openToday = (s = state) => {
    const daily = dailyWords(s)
    if (!sameDaily(daily, s.daily)) setState((cur) => ({ ...cur, daily }))
    const all = new Map(allWords(s).map((w) => [w.id, w]))
    const list = daily.ids.map((id) => all.get(id)).filter(Boolean)
    if (list.length) setPopup({ words: list, title: '오늘의 단어 ✦', key: Date.now() })
  }

  // 처음 열 때 바로 튀어나오기
  useEffect(() => {
    if (state.settings.popup) openToday()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 다른 앱에 갔다가 1분 넘게 지나서 돌아오면 다시 띄운다 (날짜가 바뀌었으면 새 단어)
  const stateRef = useRef(state)
  stateRef.current = state
  const hiddenAt = useRef(0)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now()
        return
      }
      const away = hiddenAt.current && Date.now() - hiddenAt.current > AWAY_MS
      hiddenAt.current = 0
      if (away && stateRef.current.settings.popup) openToday(stateRef.current)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const markShown = (id) =>
    setState((s) => ({ ...s, stats: { ...s.stats, [id]: { n: (s.stats[id]?.n ?? 0) + 1, last: Date.now() } } }))

  const saveWord = (fields) => {
    if (editing === 'new') {
      setState((s) => ({ ...s, mine: [{ ...fields, id: `m:${crypto.randomUUID()}`, mine: true, createdAt: Date.now() }, ...s.mine] }))
      alertDialog({ title: '단어를 추가했어요', message: '다음에 오늘의 단어를 고를 때 먼저 나와요.', icon: '✏️' })
    } else {
      setState((s) => ({ ...s, mine: s.mine.map((w) => (w.id === editing.id ? { ...w, ...fields } : w)) }))
    }
    setEditing(null)
  }

  const deleteWord = () => {
    const id = editing.id
    setState((s) => {
      const { [id]: _, ...stats } = s.stats
      return { ...s, mine: s.mine.filter((w) => w.id !== id), stats }
    })
    setEditing(null)
  }

  const openWord = (w) => setPopup({ words: [w], title: '단어', key: Date.now() })
  const closeGame = useCallback(() => setGameOpen(false), [])

  const today = state.daily?.date === todayKey() ? state.daily.ids.map((id) => byId.get(id)).filter(Boolean) : []
  const listWords = [...state.mine, ...BUILTIN_SORTED]

  return (
    <div className="app">
      <header className="top">
        <h1 className="brand">
          하루단어 <span className="brand-sub">EN · JP · KR</span>
        </h1>
        <button type="button" className="icon-btn" aria-label="설정" onClick={() => setSettingsOpen(true)}>
          ⚙
        </button>
      </header>

      {saveError && <p className="banner banner-error">{saveError}</p>}

      <button type="button" className="hero" onClick={() => openToday()}>
        <span className="hero-icon" aria-hidden>
          🎴
        </span>
        <span>
          <strong>오늘의 단어 보기</strong>
          <span className="small block">하루 {state.settings.dailyCount}개 · 매일 새로 골라요</span>
        </span>
      </button>

      <button type="button" className="hero game-hero" onClick={() => setGameOpen(true)}>
        <span className="hero-icon" aria-hidden>
          🎮
        </span>
        <span>
          <strong>단어 게임</strong>
          <span className="small block">뜻 맞추기 · 짝 맞추기 · 영어 빈칸 채우기</span>
        </span>
      </button>

      {today.length > 0 && (
        <section>
          <h2 className="section-title">📅 오늘의 단어</h2>
          <div className="today">
            {today.map((w) => (
              <button key={w.id} type="button" className="today-chip" onClick={() => setPopup({ words: [w], title: '단어', key: Date.now() })}>
                {w.emoji && <span aria-hidden>{w.emoji}</span>} {w.ko}
              </button>
            ))}
          </div>
        </section>
      )}

      <WordList words={listWords} onOpen={(w) => setPopup({ words: [w], title: '단어', key: Date.now() })} onEdit={setEditing} />

      <button type="button" className="fab" aria-label="내 단어 추가" onClick={() => setEditing('new')}>
        +
      </button>

      {gameOpen && <Games state={state} onOpenWord={openWord} onClose={closeGame} />}

      {popup && (
        <Popup
          key={popup.key}
          words={popup.words}
          title={popup.title}
          flip={state.settings.flip}
          onShown={popup.title === '단어' ? undefined : markShown}
          onClose={() => setPopup(null)}
        />
      )}

      {editing && (
        <WordForm word={editing === 'new' ? null : editing} onSave={saveWord} onDelete={deleteWord} onClose={() => setEditing(null)} />
      )}

      {settingsOpen && (
        <Settings
          settings={state.settings}
          mineCount={state.mine.length}
          onChange={(patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))}
          onResetStats={() => setState((s) => ({ ...s, stats: {} }))}
          onDeleteMine={() => setState((s) => ({ ...s, mine: [] }))}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  )
}
