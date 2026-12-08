// 화면 뒤 스크롤 잠그기. 게임 화면 위에 단어 카드가 뜨는 것처럼 겹쳐 열려도, 마지막 것이 닫힐 때만 푼다.
let count = 0
export function lockScroll() {
  if (count++ === 0) document.documentElement.classList.add('locked')
  let done = false
  return () => {
    if (done) return
    done = true
    if (--count === 0) document.documentElement.classList.remove('locked')
  }
}
