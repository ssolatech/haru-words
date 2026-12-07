// 발음 듣기: 폰(브라우저)에 들어 있는 음성(speechSynthesis)을 쓴다. 무료이고 인터넷이 없어도 된다.
// 일본어 음성이 폰에 없으면 소리가 안 나거나 다른 언어 음성으로 읽을 수 있다. (설정 화면에 안내)
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

function voicesFor(lang) {
  if (!canSpeak) return []
  const prefix = lang.slice(0, 2)
  return speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(prefix))
}

/** 음성 목록은 늦게 준비되기도 해서, 준비될 때까지 잠깐 기다린다. */
export function waitVoices(timeout = 1500) {
  if (!canSpeak) return Promise.resolve([])
  const now = speechSynthesis.getVoices()
  if (now.length) return Promise.resolve(now)
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices())
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, timeout)
  })
}

export const hasVoice = (lang) => voicesFor(lang).length > 0

/** lang: 'en-US' | 'ja-JP'. 괄호 안 설명은 읽지 않는다. */
export function speak(text, lang) {
  if (!canSpeak || !text) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/\s*\([^)]*\)/g, ''))
  u.lang = lang
  u.rate = 0.85
  const voice = voicesFor(lang).find((v) => v.lang.replace('_', '-') === lang) ?? voicesFor(lang)[0]
  if (voice) u.voice = voice
  speechSynthesis.speak(u)
}
