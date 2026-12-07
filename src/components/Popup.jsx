import { useEffect, useRef, useState } from 'react'
import WordCard from './WordCard.jsx'

// 확! 튀어나오는 전체 화면 단어 카드. words를 차례대로 보여 준다.
// 카드를 누르면 뒤집기(퀴즈), 옆으로 밀거나 '다음 단어'를 누르면 다음 카드.
export default function Popup({ words, title, quiz, onShown, onClose }) {
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [leaving, setLeaving] = useState(null) // 'left' | 'down'
  const drag = useRef(null)
  const cardRef = useRef(null)
  const total = words.length
  const word = words[idx] ?? null

  useEffect(() => {
    if (word) onShown?.(word.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  useEffect(() => {
    document.documentElement.classList.add('locked')
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('locked')
    }
  })

  const next = () => {
    if (leaving || !word) return
    setLeaving('left')
    setTimeout(() => {
      setIdx((i) => i + 1)
      setFlipped(false)
      setLeaving(null)
    }, 220)
  }

  const close = () => {
    if (leaving === 'down') return
    setLeaving('down')
    setTimeout(onClose, 200)
  }

  // 옆으로 밀어서 넘기기. 조금만 움직였으면 '누르기'로 보고 뒤집는다.
  const onPointerDown = (e) => {
    if (e.target.closest('button')) return
    drag.current = { x: e.clientX, moved: false }
  }
  const onPointerMove = (e) => {
    if (!drag.current || !cardRef.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 8) drag.current.moved = true
    if (drag.current.moved) cardRef.current.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`
  }
  const onPointerUp = (e) => {
    if (!drag.current) return
    const { x, moved } = drag.current
    drag.current = null
    if (cardRef.current) cardRef.current.style.transform = ''
    if (moved && Math.abs(e.clientX - x) > 70) next()
    else if (!moved && quiz) setFlipped((f) => !f)
  }

  return (
    <div className={`popup ${leaving === 'down' ? 'popup-out' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="popup-top">
        <span className="popup-title">
          {title} {word && total > 1 ? `${idx + 1} / ${total}` : ''}
        </span>
        <button type="button" className="icon-btn light" aria-label="닫기" onClick={close}>
          ✕
        </button>
      </div>

      {word ? (
        <div
          ref={cardRef}
          key={idx}
          className={`pop-card ${leaving === 'left' ? 'card-out' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null
            if (cardRef.current) cardRef.current.style.transform = ''
          }}
        >
          <WordCard word={word} quiz={quiz} flipped={flipped} onFlip={() => {}} />
        </div>
      ) : (
        <div key="end" className="pop-card pop-end">
          <div className="pop-end-icon">🎉</div>
          <p className="end-title">오늘 단어를 모두 봤어요</p>
          <p className="muted small">내일은 새로운 단어가 기다려요.</p>
        </div>
      )}

      <div className="popup-actions">
        {word && idx < total - 1 && (
          <button type="button" className="pop-btn ghost" onClick={next}>
            다음 단어 ›
          </button>
        )}
        {word && idx === total - 1 && total > 1 && (
          <button type="button" className="pop-btn ghost" onClick={next}>
            다 봤어요 ✓
          </button>
        )}
        <button type="button" className="pop-btn main" onClick={close}>
          닫기
        </button>
      </div>
    </div>
  )
}
