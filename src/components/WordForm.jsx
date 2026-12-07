import { useState } from 'react'
import Sheet from './Sheet.jsx'
import { confirmDialog } from './Dialog.jsx'
import { LIMITS, cleanWord } from '../store.js'
import { isKana, toRomaji } from '../romaji.js'

// 내 단어 추가·고치기. word가 있으면 고치기.
export default function WordForm({ word, onSave, onDelete, onClose }) {
  const [f, setF] = useState({
    ko: word?.ko ?? '',
    en: word?.en ?? '',
    ja: word?.ja ?? '',
    kana: word?.kana && word.kana !== word.ja ? word.kana : '',
    emoji: word?.emoji && word.emoji !== '📝' ? word.emoji : '',
  })
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }))

  const kanaBad = f.kana.trim() && !isKana(f.kana.trim())
  const reading = f.kana.trim() || (isKana(f.ja.trim()) ? f.ja.trim() : '')
  const cleaned = kanaBad ? null : cleanWord(f)
  const problem = !f.ko.trim()
    ? '한국어 뜻을 적어 주세요.'
    : !f.en.trim() && !f.ja.trim()
      ? '영어나 일본어 중 하나는 적어 주세요.'
      : kanaBad
        ? '읽는 법은 히라가나나 가타카나로 적어 주세요.'
        : ''

  const submit = (e) => {
    e.preventDefault()
    if (cleaned) onSave(cleaned)
  }

  const remove = async () => {
    const ok = await confirmDialog({ title: '이 단어를 지울까요?', message: '지운 단어는 되돌릴 수 없어요.', confirmText: '지우기', tone: 'danger' })
    if (ok) onDelete()
  }

  return (
    <Sheet title={word ? '내 단어 고치기' : '내 단어 추가'} onDismiss={onClose}>
      <form className="form" onSubmit={submit}>
        <label>
          <span className="label">🇰🇷 한국어 뜻 *</span>
          <input value={f.ko} onChange={set('ko')} maxLength={LIMITS.ko} placeholder="예) 고양이" autoFocus={!word} />
        </label>
        <label>
          <span className="label">🇺🇸 영어</span>
          <input value={f.en} onChange={set('en')} maxLength={LIMITS.en} placeholder="예) cat" lang="en" autoCapitalize="none" />
        </label>
        <label>
          <span className="label">🇯🇵 일본어 (한자나 가나)</span>
          <input value={f.ja} onChange={set('ja')} maxLength={LIMITS.ja} placeholder="예) 猫" lang="ja" />
        </label>
        <label>
          <span className="label">🇯🇵 읽는 법 (히라가나·가타카나, 한자로 적었을 때)</span>
          <input value={f.kana} onChange={set('kana')} maxLength={LIMITS.kana} placeholder="예) ねこ" lang="ja" />
          {reading && !kanaBad && <span className="tiny muted">로마자: {toRomaji(reading)}</span>}
        </label>
        <label>
          <span className="label">그림 (이모지, 선택)</span>
          <input value={f.emoji} onChange={set('emoji')} maxLength={LIMITS.emoji} placeholder="예) 🐱" />
        </label>

        {problem && <p className="small muted">{problem}</p>}

        <div className="form-actions">
          {word && (
            <button type="button" className="danger-btn" onClick={remove}>
              지우기
            </button>
          )}
          <button type="submit" className="primary-btn grow" disabled={!cleaned}>
            저장
          </button>
        </div>
      </form>
    </Sheet>
  )
}
