// 기본 단어: 일상 기초 단어. 한 줄 = 그림|영어|일본어 표기|일본어 읽기(가나)|한국어
// 일본어 표기가 보통 가나로만 쓰는 단어면 표기와 읽기가 같다. 로마자는 읽기에서 자동으로 만든다(romaji.js).
// 단어를 고치거나 빼도 다른 단어의 기록은 그대로다. (단어의 id는 'b:' + 영어)
import { DICT_RAW } from './dictWords.js'

const RAW = `
🍎|apple|りんご|りんご|사과
🍌|banana|バナナ|バナナ|바나나
🍓|strawberry|いちご|いちご|딸기
🍚|rice (meal)|ご飯|ごはん|밥
🍞|bread|パン|パン|빵
🥚|egg|卵|たまご|달걀
🐟|fish|魚|さかな|생선
🥩|meat|肉|にく|고기
🥬|vegetable|野菜|やさい|채소
💧|water|水|みず|물
🍵|tea|お茶|おちゃ|차
☕|coffee|コーヒー|コーヒー|커피
🥛|milk|牛乳|ぎゅうにゅう|우유
🍺|beer|ビール|ビール|맥주
🍰|cake|ケーキ|ケーキ|케이크
🧂|salt|塩|しお|소금
🍬|sugar|砂糖|さとう|설탕
🍱|lunch box|弁当|べんとう|도시락
🍳|breakfast|朝ご飯|あさごはん|아침밥
🍲|dinner|晩ご飯|ばんごはん|저녁밥
🍽️|meal|食事|しょくじ|식사
🍣|sushi|寿司|すし|초밥
😋|delicious|おいしい|おいしい|맛있다
🌶️|spicy|辛い|からい|맵다
🍭|sweet|甘い|あまい|달다
🏠|house|家|いえ|집
🏫|school|学校|がっこう|학교
🏢|company|会社|かいしゃ|회사
🏥|hospital|病院|びょういん|병원
🚉|station|駅|えき|역
🏪|convenience store|コンビニ|コンビニ|편의점
🏨|hotel|ホテル|ホテル|호텔
🛫|airport|空港|くうこう|공항
🏦|bank|銀行|ぎんこう|은행
📚|library|図書館|としょかん|도서관
🍴|restaurant|レストラン|レストラン|식당
🌳|park|公園|こうえん|공원
🚻|restroom|トイレ|トイレ|화장실
🛒|supermarket|スーパー|スーパー|슈퍼마켓
💊|pharmacy|薬局|やっきょく|약국
⛩️|shrine|神社|じんじゃ|신사
🏯|castle|城|しろ|성
♨️|hot spring|温泉|おんせん|온천
🌊|sea|海|うみ|바다
⛰️|mountain|山|やま|산
🏞️|river|川|かわ|강
🚃|train|電車|でんしゃ|전철
🚌|bus|バス|バス|버스
🚕|taxi|タクシー|タクシー|택시
🚗|car|車|くるま|자동차
🚲|bicycle|自転車|じてんしゃ|자전거
🎫|ticket|切符|きっぷ|표
🗺️|map|地図|ちず|지도
🧳|luggage|荷物|にもつ|짐
🛂|passport|パスポート|パスポート|여권
🛎️|reservation|予約|よやく|예약
🎁|souvenir|お土産|おみやげ|기념품
💴|money|お金|おかね|돈
💵|cash|現金|げんきん|현금
💳|card|カード|カード|카드
🧾|receipt|レシート|レシート|영수증
📅|today|今日|きょう|오늘
⏭️|tomorrow|明日|あした|내일
⏮️|yesterday|昨日|きのう|어제
⌚|now|今|いま|지금
🌅|morning|朝|あさ|아침
🏙️|daytime|昼|ひる|낮
🌙|night|夜|よる|밤
⏰|time|時間|じかん|시간
🌸|spring|春|はる|봄
🏖️|summer|夏|なつ|여름
🍁|autumn|秋|あき|가을
⛄|winter|冬|ふゆ|겨울
🎂|birthday|誕生日|たんじょうび|생일
🛋️|day off|休み|やすみ|휴일
🎉|festival|祭り|まつり|축제
👤|person|人|ひと|사람
👨‍👩‍👧|family|家族|かぞく|가족
🧑‍🤝‍🧑|friend|友達|ともだち|친구
👩|mother|母|はは|어머니
👨|father|父|ちち|아버지
👶|child|子供|こども|아이
🧑‍🏫|teacher|先生|せんせい|선생님
🧑‍🎓|student|学生|がくせい|학생
💑|boyfriend / girlfriend|恋人|こいびと|연인
👦|older brother|兄|あに|형, 오빠
👧|older sister|姉|あね|누나, 언니
🧒|younger brother|弟|おとうと|남동생
👱‍♀️|younger sister|妹|いもうと|여동생
🏷️|name|名前|なまえ|이름
🌏|country|国|くに|나라
🗾|Japan|日本|にほん|일본
🇰🇷|Korea|韓国|かんこく|한국
💬|word|言葉|ことば|말, 단어
👀|eye|目|め|눈
👂|ear|耳|みみ|귀
👃|nose|鼻|はな|코
👄|mouth|口|くち|입
✋|hand|手|て|손
🦶|foot|足|あし|발
💇|hair|髪|かみ|머리카락
💗|heart, mind|心|こころ|마음
🤧|cold (illness)|風邪|かぜ|감기
🤕|painful|痛い|いたい|아프다
😊|happy|嬉しい|うれしい|기쁘다
😢|sad|悲しい|かなしい|슬프다
😆|fun|楽しい|たのしい|즐겁다
😨|scary|怖い|こわい|무섭다
😴|sleepy|眠い|ねむい|졸리다
😩|tired|疲れた|つかれた|피곤하다
😍|to like|好き|すき|좋아하다
🙅|to dislike|嫌い|きらい|싫어하다
😌|relief|安心|あんしん|안심
🥰|love|愛|あい|사랑
😳|embarrassed|恥ずかしい|はずかしい|부끄럽다
😠|to get angry|怒る|おこる|화내다
🙏|thank you|ありがとう|ありがとう|고마워요
🙇|I'm sorry|ごめんなさい|ごめんなさい|미안해요
👋|hello|こんにちは|こんにちは|안녕하세요
🌄|good morning|おはよう|おはよう|좋은 아침
🌃|good night|おやすみ|おやすみ|잘 자요
🙋|excuse me|すみません|すみません|저기요, 실례합니다
⭕|yes|はい|はい|네
❌|no|いいえ|いいえ|아니요
🛍️|please give me|ください|ください|주세요
💲|how much|いくら|いくら|얼마
📍|here|ここ|ここ|여기
👉|there|そこ|そこ|거기
❓|where|どこ|どこ|어디
🕐|when|いつ|いつ|언제
🤔|what|何|なに|무엇
🕵️|who|誰|だれ|누구
➡️|right|右|みぎ|오른쪽
⬅️|left|左|ひだり|왼쪽
🔼|above|上|うえ|위
🔽|below|下|した|아래
⏩|front|前|まえ|앞
🔙|behind|後ろ|うしろ|뒤
🍙|to eat|食べる|たべる|먹다
🥤|to drink|飲む|のむ|마시다
👁️|to see|見る|みる|보다
🎧|to listen|聞く|きく|듣다
🗣️|to speak|話す|はなす|말하다
📖|to read|読む|よむ|읽다
✍️|to write|書く|かく|쓰다
🏃|to run|走る|はしる|달리다
🚶|to walk|歩く|あるく|걷다
🛌|to sleep|寝る|ねる|자다
⏰|to wake up|起きる|おきる|일어나다
🚪|to go|行く|いく|가다
🏡|to come|来る|くる|오다
↩️|to go home|帰る|かえる|돌아가다
🛒|to buy|買う|かう|사다
🏪|to sell|売る|うる|팔다
🎁|to give|あげる|あげる|주다
🤝|to meet|会う|あう|만나다
💭|to think|思う|おもう|생각하다
💡|to understand|分かる|わかる|알다, 이해하다
📝|to study|勉強する|べんきょうする|공부하다
💼|to work|働く|はたらく|일하다
🎤|to sing|歌う|うたう|노래하다
💃|to dance|踊る|おどる|춤추다
🏊|to swim|泳ぐ|およぐ|수영하다
🧑‍🍳|to make|作る|つくる|만들다
⏳|to wait|待つ|まつ|기다리다
🔍|to look for|探す|さがす|찾다
🙌|to help|手伝う|てつだう|돕다
👜|to hold|持つ|もつ|들다, 가지다
🛁|to take a bath|お風呂に入る|おふろにはいる|목욕하다
🔧|to use|使う|つかう|사용하다
😂|to laugh|笑う|わらう|웃다
😭|to cry|泣く|なく|울다
🎈|to play|遊ぶ|あそぶ|놀다
📞|to make a call|電話する|でんわする|전화하다
🔓|to open|開ける|あける|열다
🔒|to close|閉める|しめる|닫다
🪑|to sit|座る|すわる|앉다
🧍|to stand|立つ|たつ|서다
🐘|big|大きい|おおきい|크다
🐭|small|小さい|ちいさい|작다
🥵|hot (weather)|暑い|あつい|덥다
🥶|cold (weather)|寒い|さむい|춥다
🆕|new|新しい|あたらしい|새롭다
🏚️|old (thing)|古い|ふるい|오래되다
💸|expensive|高い|たかい|비싸다
🏷️|cheap|安い|やすい|싸다
⚡|fast|速い|はやい|빠르다
🐢|slow|遅い|おそい|느리다
👍|good|いい|いい|좋다
👎|bad|悪い|わるい|나쁘다
✨|pretty, clean|きれい|きれい|예쁘다, 깨끗하다
🐱|cute|かわいい|かわいい|귀엽다
💪|strong|強い|つよい|강하다
🪶|light (weight)|軽い|かるい|가볍다
🏋️|heavy|重い|おもい|무겁다
📏|long|長い|ながい|길다
✂️|short|短い|みじかい|짧다
🧭|far|遠い|とおい|멀다
🚏|near|近い|ちかい|가깝다
🙆|easy|簡単|かんたん|쉽다
🧩|difficult|難しい|むずかしい|어렵다
📢|noisy|うるさい|うるさい|시끄럽다
🤫|quiet|静か|しずか|조용하다
👌|all right|大丈夫|だいじょうぶ|괜찮다
🏃‍♀️|busy|忙しい|いそがしい|바쁘다
🤩|interesting|面白い|おもしろい|재미있다
💎|precious|大切|たいせつ|소중하다
⚠️|dangerous|危ない|あぶない|위험하다
🆘|help me!|助けて|たすけて|도와주세요
☀️|sun|太陽|たいよう|태양
🌧️|rain|雨|あめ|비
❄️|snow|雪|ゆき|눈
🌬️|wind|風|かぜ|바람
☁️|cloud|雲|くも|구름
🌤️|weather|天気|てんき|날씨
🌌|sky|空|そら|하늘
⭐|star|星|ほし|별
🌷|flower|花|はな|꽃
🌲|tree|木|き|나무
🐶|dog|犬|いぬ|개
🐈|cat|猫|ねこ|고양이
🐦|bird|鳥|とり|새
📱|cell phone|携帯|けいたい|휴대폰
💻|computer|パソコン|パソコン|컴퓨터
📕|book|本|ほん|책
👛|wallet|財布|さいふ|지갑
⏱️|clock, watch|時計|とけい|시계
👕|clothes|服|ふく|옷
👟|shoes|靴|くつ|신발
☂️|umbrella|傘|かさ|우산
👓|glasses|眼鏡|めがね|안경
🎒|bag|かばん|かばん|가방
🔑|key|鍵|かぎ|열쇠
🪟|window|窓|まど|창문
🚪|door|ドア|ドア|문
🛏️|bed|ベッド|ベッド|침대
📺|television|テレビ|テレビ|텔레비전
✉️|letter|手紙|てがみ|편지
📷|photo|写真|しゃしん|사진
🎵|music|音楽|おんがく|음악
🎬|movie|映画|えいが|영화
🎮|game|ゲーム|ゲーム|게임
📰|newspaper|新聞|しんぶん|신문
🖊️|pen|ペン|ペン|펜
`

const BASIC = RAW.trim()
  .split('\n')
  .map((line) => {
    const [emoji, en, ja, kana, ko] = line.split('|')
    return { id: `b:${en}`, emoji, en, ja, kana, ko, level: 1, mine: false }
  })

// 한국어기초사전 초급·중급 단어 (dictWords.js). 위 기본 단어와 한국어가 같은 낱말은 뺀다.
const basicKo = new Set(BASIC.map((w) => w.ko))
const DICT = DICT_RAW.trim()
  .split('\n')
  .map((line) => {
    const [level, emoji, en, ja, kana, ko] = line.split('|')
    return { id: `k:${ko}|${en}`, emoji, en, ja, kana, ko, level: Number(level), mine: false }
  })
  .filter((w, i, all) => !basicKo.has(w.ko) && all.findIndex((x) => x.id === w.id) === i)

export const BUILTIN = [...BASIC, ...DICT]
// 단어장에 보여 줄 순서: 가나다순
export const BUILTIN_SORTED = [...BUILTIN].sort((a, b) => a.ko.localeCompare(b.ko, 'ko'))
export const LEVEL_NAMES = { 1: '초급', 2: '중급' }
