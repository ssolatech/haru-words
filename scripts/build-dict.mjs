// 한국어기초사전(초급·중급) 데이터로 src/dictWords.js를 만든다.
// 사용법: node scripts/build-dict.mjs <한국어기초사전 행 JSON> <jmdict-eng-common JSON> src/dictWords.js
// - 한국어기초사전: huggingface.co/datasets/hac541309/basic_korean_dict (xls_20230601에서 만든 공개본)을 필드별로 나눠 초급·중급만 남긴 JSON
// - JMdict: github.com/scriptin/jmdict-simplified 의 jmdict-eng-common
import fs from 'fs'
const [levelsPath, jmPath, outPath] = process.argv.slice(2)
const fixesPath = new URL('./dict-fixes.tsv', import.meta.url)
const rows = JSON.parse(fs.readFileSync(levelsPath, 'utf8'))
const jm = JSON.parse(fs.readFileSync(jmPath, 'utf8')).words

// JMdict 색인: 한자 표기 -> 항목들
const byKanji = new Map()
for (const e of jm) for (const k of e.kanji) {
  if (!byKanji.has(k.text)) byKanji.set(k.text, [])
  byKanji.get(k.text).push(e)
}
const isKana = (s) => /^[ぁ-ゖァ-ヺー]+$/.test(s)
const RARE = new Set(['rK', 'sK', 'iK', 'oK', 'ateji'])

const EMOJI = {
  '개념 > 시간': '⏰', '인간 > 감정': '💗', '개념 > 위치 및 방향': '🧭', '사회 생활 > 사회 활동': '🤝', '개념 > 모양': '🔷',
  '인간 > 신체 행위': '🙌', '개념 > 수': '🔢', '개념 > 정도': '📶', '인간 > 신체 부위': '🫀', '사회 생활 > 언어 행위': '💬',
  '인간 > 사람의 종류': '🧑', '삶 > 여가 활동': '🎡', '경제 생활 > 경제 행위': '💰', '삶 > 친족 관계': '👪', '개념 > 세는 말': '🔢',
  '인간 > 태도': '🙂', '개념 > 지역': '🗺️', '인간 > 인지 행위': '🧠', '개념 > 양': '⚖️', '개념 > 순서': '🔢',
  '자연 > 기상 및 기후': '⛅', '경제 생활 > 경제 수단': '💳', '식생활 > 음식': '🍲', '개념 > 지시': '👉', '개념 > 색깔': '🎨',
  '삶 > 병과 증상': '🤒', '교육 > 교수 학습 행위': '📚', '주생활 > 생활 용품': '🧺', '식생활 > 식사 및 조리 행위': '🍳',
  '의생활 > 의복 착용 행위': '👕', '주생활 > 주택 구성': '🏠', '인간 > 능력': '💪', '인간 > 성격': '😊', '식생활 > 식재료': '🥕',
  '주생활 > 가사 행위': '🧹', '개념 > 성질': '🔍', '식생활 > 맛': '😋', '개념 > 의문': '❓', '개념 > 밝기': '💡',
  '사회 생활 > 교통 이용 장소': '🚉', '삶 > 삶의 행위': '🌱', '인간 > 감각': '👀', '사회 생활 > 교통 이용 행위': '🚌',
  '사회 생활 > 통신 행위': '📱', '사회 생활 > 직업': '💼', '의생활 > 옷 종류': '👗', '인간 > 생리 현상': '🥱',
  '사회 생활 > 인간관계': '🫂', '개념 > 인칭': '🙋', '삶 > 일상 행위': '🪥', '인간 > 체력 상태': '🔋', '사회 생활 > 교통 수단': '🚗',
  '의생활 > 모자, 신발, 장신구': '👟', '인간 > 용모': '💇', '사회 생활 > 소통 수단': '✉️', '동식물 > 식물의 부분': '🌿',
  '식생활 > 음료': '🥤', '교육 > 학습 관련 사물': '✏️', '사회 생활 > 직장 생활': '🏢', '자연 > 지형': '⛰️', '식생활 > 조리 도구': '🍳',
  '삶 > 치료 행위': '🩺', '개념 > 접속': '🔗', '정치와 행정 > 사법 및 치안 행위': '⚖️', '사회 생활 > 매체': '📺',
  '경제 생활 > 경제 행위 장소': '🏬', '주생활 > 주거 상태': '🏡', '동식물 > 동물류': '🐾', '교육 > 교수 학습 주체': '🧑‍🏫',
  '경제 생활 > 경제 행위 주체': '🧾', '자연 > 천체': '🌙', '정치와 행정 > 정치 및 행정 주체': '🏛️', '식생활 > 채소': '🥬',
  '교육 > 학문 행위': '🔬', '삶 > 여가 시설': '🎢', '의생활 > 미용 행위': '💅', '정치와 행정 > 정치 및 행정 행위': '🏛️',
  '사회 생활 > 말': '🗣️', '교육 > 전공과 교과목': '📐', '삶 > 가족 행사': '🎉', '문화 > 문화 활동 주체': '🎭', '개념 > 빈도': '🔁',
  '자연 > 자원': '⛏️', '삶 > 약품류': '💊', '문화 > 문화 활동': '🎭', '주생활 > 건물 종류': '🏢', '삶 > 삶의 상태': '🌱',
  '사회 생활 > 직위': '👔', '교육 > 학교 시설': '🏫', '식생활 > 과일': '🍑', '개념 > 온도': '🌡️', '정치와 행정 > 사법 및 치안 주체': '👮',
  '문화 > 전통 문화': '🏮', '개념 > 속도': '⚡', '문화 > 문화 생활 장소': '🎪', '식생활 > 식생활 관련 장소': '🍽️', '교육 > 교육 기관': '🏫',
  '정치와 행정 > 공공 기관': '🏛️', '사회 생활 > 사회 행사': '🎊', '경제 생활 > 경제 상태': '📈', '삶 > 여가 도구': '🎾',
  '문화 > 대중 문화': '🎤', '동식물 > 동물의 부분': '🐾', '인간 > 신체 변화': '🧬', '삶 > 치료 시설': '🏥', '의생활 > 옷의 부분': '🧵',
  '자연 > 지표면 사물': '🪨', '문화 > 예술': '🖼️', '동식물 > 식물류': '🌳', '사회 생활 > 직장': '🏢', '주생활 > 주거 행위': '🏠',
  '인간 > 신체 내부 구성': '🫁', '자연 > 재해': '🌪️', '문화 > 문학': '📖', '식생활 > 곡류': '🌾', '동식물 > 동식물 행위': '🐣',
}
const TOP = { '자연': '🌿', '동식물': '🐾', '식생활': '🍽️', '의생활': '👕', '주생활': '🏠', '교육': '📚', '경제 생활': '💰', '문화': '🎭', '정치와 행정': '🏛️', '삶': '🌱', '인간': '🧑', '사회 생활': '🤝', '개념': '💭' }

const POS_OK = new Set(['명사', '동사', '형용사', '부사', '대명사', '수사', '관형사', '감탄사'])

function pickJa(raw, pos) {
  if (!raw || raw.startsWith('(')) return null
  for (let item of raw.split('。')) {
    item = item.trim()
    if (!item || /[\s～〜…()（）「」]/.test(item)) continue
    let kana, ja
    const m = item.match(/^([^【】]+)【([^【】]+)】$/)
    if (m) {
      kana = m[1].split('・')[0]
      const forms = m[2].split('・')
      ja = forms[0]
      let found = null
      for (const f of forms) {
        const entries = (byKanji.get(f) || []).filter((e) => e.kana.some((k) => k.text === kana))
        if (entries.length) { found = { f, e: entries[0] }; break }
      }
      if (found) {
        const kj = found.e.kanji.find((k) => k.text === found.f)
        const uk = (found.e.sense[0]?.misc || []).includes('uk')
        if (uk) ja = kana
        else if (kj && kj.tags.some((t) => RARE.has(t))) {
          const good = found.e.kanji.find((k) => k.common && !k.tags.some((t) => RARE.has(t)))
          ja = good ? good.text : kana
        } else ja = found.f
      }
    } else {
      kana = ja = item
    }
    if (!isKana(kana) || ja.length > 12 || kana.length > 16) continue
    if (pos === '형용사' && kana.endsWith('だ') && ja.endsWith('だ') && kana.length > 2) { kana = kana.slice(0, -1); ja = ja.slice(0, -1) }
    return { ja, kana }
  }
  return null
}

function pickEn(raw) {
  if (!raw || raw.startsWith('(') || raw.startsWith('-')) return null
  const parts = raw.split(';').map((s) => s.trim()).filter(Boolean)
  let en = parts[0]
  if (!en) return null
  if (parts[1] && (en + ', ' + parts[1]).length <= 26) en += ', ' + parts[1]
  if (en.length > 40) return null
  return en
}

// 같은 표제어·품사라도 발음/원어/의미 범주가 바뀌면 다른 낱말(동형어)로 본다. 낱말마다 첫 뜻만 쓴다.
const out = []
const seen = new Set()
let cur = null
let skipped = 0
for (const o of rows) {
  const ko = o['표제어'], pos = o['품사']
  const cat = (o['의미 범주'] || '').split(',')[0].trim()
  const base = [ko, pos, o['발음'] || '', o['원어'] || ''].join('|')
  let isNew
  if (!cur || cur.base !== base) isNew = true
  else isNew = cat !== cur.cat
  if (!isNew) continue
  cur = { base, cat }
  const level = (o['어휘 등급'] || '').startsWith('초급') ? 1 : 2
  if (!POS_OK.has(pos) || /[\d^\-\s]/.test(ko) || o['구분'] !== '단어') { skipped++; continue }
  const en = pickEn(o['영어 대역어'])
  const j = pickJa(o['일본어 대역어'], pos)
  if (!en || !j) { skipped++; continue }
  const key = ko + '|' + en
  if (seen.has(key)) continue
  seen.add(key)
  // 그림은 뜻이 분명한 것만: 명사(개념 범주 제외)와 맛·색깔 낱말
  const concreteNoun = pos === '명사' && !cat.startsWith('개념') || cat === '개념 > 시간' && pos === '명사'
  const emoji = concreteNoun || cat === '식생활 > 맛' || cat === '개념 > 색깔' ? EMOJI[cat] || '' : ''
  const enClean = en.replace(/^being /, '')
  out.push([level, emoji, enClean, j.ja, j.kana, ko].join('|'))
}
// 사람이 검토해서 고친 내용(scripts/dict-fixes.tsv): 한국어<TAB>원래 영어<TAB>DROP 또는 그림|영어|일본어|읽기
const fixes = new Map()
if (fs.existsSync(fixesPath)) {
  for (const line of fs.readFileSync(fixesPath, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue
    const [ko, en, fix] = line.split('\t')
    if (ko && en && fix) fixes.set(ko + '|' + en, fix.trim())
  }
}
let fixed = 0, dropped = 0
const used = new Set()
for (let i = out.length - 1; i >= 0; i--) {
  const [level, , en, , , ko] = out[i].split('|')
  const fix = fixes.get(ko + '|' + en)
  if (!fix) continue
  used.add(ko + '|' + en)
  if (fix === 'DROP') { out.splice(i, 1); dropped++; continue }
  const [emoji, nen, nja, nkana] = fix.split('|')
  if (!nen || !nja || !isKana(nkana)) throw new Error('bad fix: ' + ko + ' ' + fix)
  out[i] = [level, emoji, nen, nja, nkana, ko].join('|')
  fixed++
}
// 고친 뒤 같은 낱말(한국어+영어)이 겹치면 하나만 남긴다 (예: -적 낱말의 명사·관형사)
{
  const keep = new Set()
  for (let i = 0; i < out.length; i++) {
    const [, , en, , , ko] = out[i].split('|')
    if (keep.has(ko + '|' + en)) { out.splice(i, 1); i--; dropped++ } else keep.add(ko + '|' + en)
  }
}
const unused = [...fixes.keys()].filter((k) => !used.has(k))
console.log('fixes applied', fixed, 'dropped', dropped, 'unmatched', unused.length, unused.slice(0, 10))
if (out.some((l) => l.includes('`') || l.includes('${') || l.includes(String.fromCharCode(92)))) throw new Error('bad char')
console.log('words', out.length, 'L1', out.filter((l) => l[0] === '1').length, 'L2', out.filter((l) => l[0] === '2').length, 'skipped', skipped)
const header = `// 자동 생성 파일 (scripts/build-dict.mjs) — 손으로 고치지 마세요.
// 출처: 국립국어원 「한국어기초사전」(https://krdict.korean.go.kr) 초급·중급 어휘와 영어·일본어 대역어, CC BY-SA 2.0 KR.
//       일본어 표기 정리에 JMdict(EDRDG, https://www.edrdg.org/edrdg/licence.html) CC BY-SA 4.0 참고.
// 이 데이터(가공본)도 같은 조건(CC BY-SA)으로 공개한다.
// 한 줄 = 등급(1 초급, 2 중급)|그림|영어|일본어 표기|일본어 읽기|한국어
`
fs.writeFileSync(outPath, header + 'export const DICT_RAW = `\n' + out.join('\n') + '\n`\n')
