import { useState } from 'react'
import { LEVEL_NAMES } from '../words.js'

// 단어장: 검색 + 전체/초급/중급/내 단어. 단어를 누르면 카드로 크게 본다.
export default function WordList({ words, onOpen, onEdit }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(40)

  const query = q.trim().toLowerCase()
  const shown = words.filter(
    (w) =>
      (filter === 'all' || (filter === 'mine' ? w.mine : !w.mine && w.level === filter)) &&
      (!query || [w.ko, w.en, w.ja, w.kana].some((t) => t && t.toLowerCase().includes(query))),
  )
  const mineCount = words.filter((w) => w.mine).length

  return (
    <section className="wordbook">
      <h2 className="section-title">📒 단어장 <span className="muted small">{words.length}개</span></h2>
      <input
        className="search"
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setLimit(40)
        }}
        placeholder="한국어·영어·일본어로 찾기"
        aria-label="단어 찾기"
      />
      <div className="filters">
        <button type="button" className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          전체
        </button>
        {[1, 2].map((lv) => (
          <button key={lv} type="button" className={`chip ${filter === lv ? 'active' : ''}`} onClick={() => { setFilter(lv); setLimit(40) }}>
            {LEVEL_NAMES[lv]}
          </button>
        ))}
        <button type="button" className={`chip ${filter === 'mine' ? 'active' : ''}`} onClick={() => setFilter('mine')}>
          ✏️ 내 단어 {mineCount}
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="empty muted">{filter === 'mine' && !query ? '아래 + 버튼으로 내 단어를 추가해 보세요.' : '찾는 단어가 없어요.'}</p>
      ) : (
        <ul className="words">
          {shown.slice(0, limit).map((w) => (
            <li key={w.id} className="word-row">
              <button type="button" className="word-main" onClick={() => onOpen(w)}>
                <span className="row-emoji" aria-hidden>{w.emoji || '·'}</span>
                <span className="row-text">
                  <strong>
                    {w.ko}
                    {!w.mine && LEVEL_NAMES[w.level] && <span className={`row-level lv${w.level}`}>{LEVEL_NAMES[w.level]}</span>}
                  </strong>
                  <span className="row-sub">
                    {w.en}
                    {w.en && w.ja && ' · '}
                    <span lang="ja">{w.ja}</span>
                  </span>
                </span>
              </button>
              {w.mine && (
                <button type="button" className="icon-btn" aria-label={`${w.ko} 고치기`} onClick={() => onEdit(w)}>
                  ✏️
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {shown.length > limit && (
        <button type="button" className="more-btn" onClick={() => setLimit((l) => l + 60)}>
          더 보기 ({shown.length - limit}개 남음)
        </button>
      )}
    </section>
  )
}
