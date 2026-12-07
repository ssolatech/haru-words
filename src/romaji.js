// 가나(히라가나·가타카나) → 로마자(헵번식). 발음을 읽는 데 도움을 주는 용도다.
// - っ/ッ: 다음 자음을 겹친다 (きっぷ → kippu, ち 앞은 tch: まっちゃ → matcha)
// - ん: n (모음이나 y 앞에서는 n' 으로 끊는다: きんえん → kin'en)
// - ー(장음): 앞 모음 위에 줄을 긋는다 (コーヒー → kōhī)
// - 그 밖의 장음(おう, えい 등)은 쓰인 그대로 적는다 (がっこう → gakkou)
const BASE = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
}

// 작은 ゃゅょ와 합쳐지는 글자 (き+ゃ → kya, し+ゃ → sha)
const YOON_HEAD = { き: 'ky', ぎ: 'gy', し: 'sh', じ: 'j', ち: 'ch', ぢ: 'j', に: 'ny', ひ: 'hy', び: 'by', ぴ: 'py', み: 'my', り: 'ry' }
const YOON = { ゃ: 'a', ゅ: 'u', ょ: 'o' }
// 가타카나 외래어 표기 (ティ → ti, ファ → fa 등)
const EXTRA = { てぃ: 'ti', でぃ: 'di', とぅ: 'tu', ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', うぃ: 'wi', うぇ: 'we', うぉ: 'wo', しぇ: 'she', じぇ: 'je', ちぇ: 'che', ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo' }
const MACRON = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }

// 가타카나를 히라가나로 (글자 코드가 0x60 차이)
const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

export const isKana = (s) => /^[ぁ-ゖァ-ヺー\s]+$/.test(s)

export function toRomaji(kana) {
  const s = toHiragana(kana)
  let out = ''
  let sokuon = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const pair = s.slice(i, i + 2)
    let syl
    if (c === 'っ') {
      sokuon = true
      continue
    }
    if (c === 'ー') {
      const last = out.slice(-1)
      out = MACRON[last] ? out.slice(0, -1) + MACRON[last] : out
      continue
    }
    if (EXTRA[pair]) {
      syl = EXTRA[pair]
      i++
    } else if (YOON_HEAD[c] && YOON[s[i + 1]]) {
      syl = YOON_HEAD[c] + YOON[s[i + 1]]
      i++
    } else if (c === 'ん') {
      syl = /^[あいうえおやゆよ]/.test(s[i + 1] ?? '') ? "n'" : 'n'
    } else {
      syl = BASE[c] ?? c
    }
    if (sokuon) {
      out += syl.startsWith('ch') ? 't' : /^[a-z]/.test(syl) && !/^[aeiou]/.test(syl) ? syl[0] : ''
      sokuon = false
    }
    out += syl
  }
  // 인사말 끝의 は는 wa로 읽는다 (こんにちは, こんばんは)
  if (/(にち|ばん)は$/.test(s)) out = out.slice(0, -2) + 'wa'
  return out
}
