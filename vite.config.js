import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// 배포용 빌드에만 넣는 보안 정책(CSP). 이 앱 자신의 파일 말고는 스크립트 실행과 외부 통신을 모두 막는다.
// (글꼴도 폰에 있는 것을 쓰고, 발음은 폰에 들어 있는 음성을 써서 바깥 서버에 아무것도 요청하지 않는다)
// 개발 서버는 인라인 스크립트(HMR)를 써야 해서 넣지 않는다.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

const cspPlugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
}

// 프로토타입(데모) 빌드: 홈 화면 설치·서비스 워커 파일을 빼서, 작업물 사이트 안에서 화면 체험용으로만 쓴다.
function demoPlugin() {
  let outDir = 'dist'
  return {
    name: 'demo',
    apply: 'build',
    configResolved: (c) => {
      outDir = path.resolve(c.root, c.build.outDir)
    },
    // 작업물 사이트는 검색엔진에 안 올리기로 해서 체험판에도 noindex를 넣는다.
    transformIndexHtml: (html) =>
      html
        .replace(/\n\s*<link rel="manifest"[^>]*>/, '')
        .replace(/<meta charset="UTF-8" \/>/, '$&\n    <meta name="robots" content="noindex, nofollow" />'),
    closeBundle() {
      for (const f of ['sw.js', 'manifest.webmanifest']) fs.rmSync(path.join(outDir, f), { force: true })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), cspPlugin, ...(mode === 'demo' ? [demoPlugin()] : [])],
  // 설정 화면 맨 아래에 보이는 버전(한국 시각으로 빌드한 때). 새 버전이 적용됐는지 확인하는 용도.
  define: { __APP_VERSION__: JSON.stringify(new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 16).replace('T', ' ')) },
  base: './',
  // 단어 데이터(약 5,800개)가 앱 안에 들어 있어서 파일이 크다. 압축하면 200KB 정도라 괜찮다.
  build: { chunkSizeWarningLimit: 800 },
  server: { port: 5174 },
}))
