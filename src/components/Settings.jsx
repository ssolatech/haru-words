import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { confirmDialog } from './Dialog.jsx'
import { MAX_DAILY } from '../store.js'
import { BUILTIN, LEVEL_NAMES } from '../words.js'

const levelCounts = BUILTIN.reduce((c, w) => ({ ...c, [w.level]: (c[w.level] || 0) + 1 }), {})
import { canSpeak, hasVoice, speak, waitVoices } from '../speech.js'

export default function Settings({ settings, mineCount, onChange, onResetStats, onDeleteMine, onClose }) {
  const [voices, setVoices] = useState(null) // { en, ja }

  useEffect(() => {
    waitVoices().then(() => setVoices({ en: hasVoice('en-US'), ja: hasVoice('ja-JP') }))
  }, [])

  const resetStats = async () => {
    const ok = await confirmDialog({
      title: '본 기록을 처음부터 할까요?',
      message: '단어마다 몇 번 봤는지가 지워져서, 모든 단어가 처음부터 다시 골고루 나와요. 내 단어는 그대로예요.',
      confirmText: '처음부터',
      tone: 'warn',
    })
    if (ok) onResetStats()
  }

  const deleteMine = async () => {
    const ok = await confirmDialog({
      title: `내 단어 ${mineCount}개를 모두 지울까요?`,
      message: '지운 단어는 되돌릴 수 없어요.',
      confirmText: '모두 지우기',
      tone: 'danger',
    })
    if (ok) onDeleteMine()
  }

  return (
    <Sheet title="설정" onDismiss={onClose}>
      <div className="settings">
        <section>
          <h3>🎴 오늘의 단어</h3>
          <label className="switch-row">
            <span>
              앱을 열 때 카드 띄우기
              <span className="muted small block">다른 앱에 갔다가 1분 뒤 돌아와도 다시 떠요.</span>
            </span>
            <input type="checkbox" className="switch" checked={settings.popup} onChange={(e) => onChange({ popup: e.target.checked })} />
          </label>
          <div className="switch-row">
            <span>
              하루에 볼 단어
              <span className="muted small block">매일 이만큼 골라서, 그날은 같은 단어를 보여 줘요.</span>
            </span>
            <div className="stepper" role="group" aria-label="하루 단어 수">
              <button type="button" aria-label="하나 줄이기" disabled={settings.dailyCount <= 1} onClick={() => onChange({ dailyCount: settings.dailyCount - 1 })}>
                −
              </button>
              <strong aria-live="polite">{settings.dailyCount}개</strong>
              <button type="button" aria-label="하나 늘리기" disabled={settings.dailyCount >= MAX_DAILY} onClick={() => onChange({ dailyCount: settings.dailyCount + 1 })}>
                +
              </button>
            </div>
          </div>
          <div className="switch-row">
            <span>
              난이도
              <span className="muted small block">고른 등급에서만 오늘의 단어를 골라요. 둘 다 고르면 섞어서 나와요.</span>
            </span>
            <div className="row-btns" role="group" aria-label="난이도">
              {[1, 2].map((lv) => {
                const on = settings.levels.includes(lv)
                return (
                  <button
                    key={lv}
                    type="button"
                    className={`chip ${on ? 'active' : ''}`}
                    aria-pressed={on}
                    disabled={on && settings.levels.length === 1}
                    onClick={() => onChange({ levels: on ? settings.levels.filter((l) => l !== lv) : [...settings.levels, lv].sort() })}
                  >
                    {LEVEL_NAMES[lv]} {levelCounts[lv]}
                  </button>
                )
              })}
            </div>
          </div>
          <label className="switch-row">
            <span>
              뒤집기 퀴즈
              <span className="muted small block">
                {settings.flip ? '한국어만 먼저 보이고, 카드를 누르면 영어·일본어가 나와요.' : '꺼져 있으면 처음부터 세 언어를 모두 보여 줘요.'}
              </span>
            </span>
            <input type="checkbox" className="switch" checked={settings.flip} onChange={(e) => onChange({ flip: e.target.checked })} />
          </label>
        </section>

        <section>
          <h3>🔊 발음</h3>
          {!canSpeak ? (
            <p className="muted small">이 브라우저는 발음 듣기를 지원하지 않아요.</p>
          ) : (
            <>
              <div className="row-btns">
                <button type="button" className="chip" onClick={() => speak('Hello, nice to meet you.', 'en-US')}>
                  🇺🇸 영어 들어 보기
                </button>
                <button type="button" className="chip" onClick={() => speak('こんにちは。はじめまして。', 'ja-JP')}>
                  🇯🇵 일본어 들어 보기
                </button>
              </div>
              {voices && !voices.ja && (
                <p className="small note">
                  이 폰에서 일본어 음성을 찾지 못했어요. 일본어가 안 들리면 폰의 <strong>설정 → 일반 → 텍스트 음성 변환(TTS)</strong>에서
                  일본어 음성 데이터를 내려받아 주세요. (메뉴 이름은 폰마다 조금 달라요)
                </p>
              )}
            </>
          )}
        </section>

        <section>
          <h3>🧹 정리</h3>
          <div className="row-btns">
            <button type="button" className="chip" onClick={resetStats}>
              본 기록 처음부터
            </button>
            {mineCount > 0 && (
              <button type="button" className="chip danger" onClick={deleteMine}>
                내 단어 모두 지우기
              </button>
            )}
          </div>
          <p className="muted small">내 단어와 기록은 이 폰에만 저장되고, 어디로도 보내지 않아요.</p>
        </section>

        <section>
          <h3>📖 단어 출처</h3>
          <p className="small muted">
            초급·중급 단어와 영어·일본어 번역은 국립국어원 「한국어기초사전」(krdict.korean.go.kr)에서 가져왔어요(CC BY-SA 2.0 KR).
            일본어 표기는 JMdict(EDRDG, CC BY-SA 4.0)를 참고해 다듬었어요. 가공한 단어 데이터도 같은 조건(CC BY-SA)으로 공개해요.
          </p>
          <p className="small muted">
            빈칸 채우기 게임의 영어 예문과 한국어 번역은 Tatoeba(tatoeba.org)에서 가져왔어요(CC BY 2.0 FR). 단어 뜻에 맞는 예문만 골라 썼어요.
          </p>
        </section>

        <p className="version tiny muted">버전 {__APP_VERSION__}</p>
      </div>
    </Sheet>
  )
}
