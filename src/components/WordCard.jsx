import { toRomaji } from '../romaji.js'
import { canSpeak, speak } from '../speech.js'

function SpeakBtn({ text, lang, label }) {
  if (!canSpeak || !text) return null
  return (
    <button
      type="button"
      className="speak-btn"
      aria-label={`${label} 발음 듣기`}
      onClick={(e) => {
        e.stopPropagation() // 카드가 뒤집히지 않게
        speak(text, lang)
      }}
    >
      🔊
    </button>
  )
}

// 단어 카드. quiz면 앞면(한국어)을 누르면 뒤집혀서 영어·일본어가 나온다. 아니면 처음부터 전부 보여 준다.
export default function WordCard({ word, quiz, flipped, onFlip }) {
  const romaji = word.kana ? toRomaji(word.kana) : ''
  const kanaDiffers = word.kana && word.kana !== word.ja

  const back = (
    <div className="face back">
      {!quiz && <div className="w-emoji small-emoji">{word.emoji}</div>}
      {word.en && (
        <div className="lang">
          <span className="flag" aria-label="영어">🇺🇸</span>
          <div className="lang-body">
            <p className="w-en" lang="en">{word.en}</p>
          </div>
          <SpeakBtn text={word.en} lang="en-US" label="영어" />
        </div>
      )}
      {word.ja && (
        <div className="lang">
          <span className="flag" aria-label="일본어">🇯🇵</span>
          <div className="lang-body">
            <p className="w-ja" lang="ja">{word.ja}</p>
            {(kanaDiffers || romaji) && (
              <p className="w-read">
                {kanaDiffers && <span lang="ja">{word.kana}</span>}
                {kanaDiffers && romaji && ' · '}
                {romaji}
              </p>
            )}
          </div>
          <SpeakBtn text={word.kana || word.ja} lang="ja-JP" label="일본어" />
        </div>
      )}
      <div className="lang">
        <span className="flag" aria-label="한국어">🇰🇷</span>
        <div className="lang-body">
          <p className="w-ko">{word.ko}</p>
        </div>
      </div>
      {word.mine && <span className="mine-badge">내 단어</span>}
    </div>
  )

  if (!quiz) return <div className="wcard">{back}</div>

  return (
    <div
      className={`wcard flip ${flipped ? 'flipped' : ''}`}
      onClick={onFlip}
      role="button"
      tabIndex={0}
      aria-label={flipped ? '앞면으로 뒤집기' : '뒤집어서 정답 보기'}
      onKeyDown={(e) => (e.key === 'Enter' ? onFlip() : null)}
    >
      <div className="flip-inner">
        <div className="face front" aria-hidden={flipped}>
          <div className="w-emoji">{word.emoji}</div>
          <p className="w-ko big">{word.ko}</p>
          <p className="tap-hint">영어·일본어로 뭘까요? 눌러서 확인 👆</p>
        </div>
        <div aria-hidden={!flipped} className="back-wrap">
          {back}
        </div>
      </div>
    </div>
  )
}
