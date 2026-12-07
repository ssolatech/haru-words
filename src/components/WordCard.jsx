import { toRomaji } from '../romaji.js'
import { canSpeak, speak } from '../speech.js'
import { LEVEL_NAMES } from '../words.js'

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

// 긴 단어는 글자를 줄여서 한 화면에 들어오게 한다
const fit = (text, mid, long) => (text.length > long ? ' long' : text.length > mid ? ' mid' : '')

function Badges({ word }) {
  if (word.mine) return <span className="mine-badge">내 단어</span>
  if (LEVEL_NAMES[word.level]) return <span className={`level-badge lv${word.level}`}>{LEVEL_NAMES[word.level]}</span>
  return null
}

// 단어 카드. 기본은 처음부터 한국어·영어·일본어를 모두 보여 준다.
// flip(뒤집기 퀴즈)이 켜져 있으면 앞면(한국어)을 누르면 뒤집혀서 영어·일본어가 나온다.
export default function WordCard({ word, flip, flipped }) {
  const romaji = word.kana ? toRomaji(word.kana) : ''
  const kanaDiffers = word.kana && word.kana !== word.ja

  const langs = (
    <>
      {word.en && (
        <div className="lang">
          <span className="flag" aria-label="영어">🇺🇸</span>
          <div className="lang-body">
            <p className={'w-en' + fit(word.en, 14, 24)} lang="en">{word.en}</p>
          </div>
          <SpeakBtn text={word.en} lang="en-US" label="영어" />
        </div>
      )}
      {word.ja && (
        <div className="lang">
          <span className="flag" aria-label="일본어">🇯🇵</span>
          <div className="lang-body">
            <p className={'w-ja' + fit(word.ja, 5, 8)} lang="ja">{word.ja}</p>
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
    </>
  )

  if (!flip) {
    return (
      <div className="wcard">
        <div className="face open">
          <div className="open-head">
            {word.emoji && <div className="w-emoji small-emoji">{word.emoji}</div>}
            <Badges word={word} />
          </div>
          {langs}
          <div className="ko-meaning">
            <span className="ko-label">뜻</span>
            <p className="w-ko">{word.ko}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`wcard flip ${flipped ? 'flipped' : ''}`} aria-label={flipped ? '앞면으로 뒤집기' : '뒤집어서 정답 보기'}>
      <div className="flip-inner">
        <div className="face front" aria-hidden={flipped}>
          {word.emoji && <div className="w-emoji">{word.emoji}</div>}
          <p className={'w-ko big' + fit(word.ko, 5, 7)}>{word.ko}</p>
          <Badges word={word} />
          <p className="tap-hint">영어·일본어로 뭘까요? 눌러서 확인 👆</p>
        </div>
        <div aria-hidden={!flipped} className="back-wrap">
          <div className="face back">
            {langs}
            <div className="lang">
              <span className="flag" aria-label="한국어">🇰🇷</span>
              <div className="lang-body">
                <p className="w-ko">{word.ko}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
