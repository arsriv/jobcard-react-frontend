import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
const qa = path.join(process.env.TEMP, 'deskrelay-qa')
const { chromium } = await import(pathToFileURL(path.join(qa, 'node_modules/playwright-core/index.mjs')))
const root = path.resolve('jobcard-react-frontend')
const server = await preview({
  configFile: false,
  root,
  preview: { host: '127.0.0.1', port: 4181, strictPort: true },
})
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })
const base = 'http://127.0.0.1:4181'
const shots = path.join(root, 'docs')
fs.mkdirSync(shots, { recursive: true })
p.on('pageerror', (e) => console.log(e.message))
async function check(name) {
  await p.addScriptTag({ path: path.join(qa, 'node_modules/axe-core/axe.min.js') })
  const issues = await p.evaluate(async () =>
    (
      await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })
    ).violations.map((v) => [
      v.id,
      v.nodes.length,
      v.nodes[0].target,
      v.nodes[0].failureSummary.slice(0, 170),
    ]),
  )
  console.log(name, JSON.stringify(issues))
}
try {
  for (const route of ['/', '/login', '/signup', '/forgot-password', '/not-here']) {
    await p.goto(base + route, { waitUntil: 'networkidle' })
    await p.evaluate(() => document.fonts.ready)
    const label = route.slice(1) || 'home'
    for (const mode of ['light', 'dark']) {
      await p.emulateMedia({ colorScheme: mode })
      await p.waitForTimeout(120)
      await check(label + ' ' + mode)
      for (const w of [1440, 1024, 768, 390, 320]) {
        await p.setViewportSize({ width: w, height: w > 600 ? 900 : 844 })
        let width = await p.evaluate(() => document.documentElement.scrollWidth)
        if (width > w) console.log('overflow', label, w, width)
        if (['home', 'login'].includes(label) && (w === 1440 || w === 390))
          await p.screenshot({ path: path.join(shots, label + '-' + mode + w + '.png') })
      }
      await p.setViewportSize({ width: 1440, height: 900 })
    }
    await p.emulateMedia({ colorScheme: 'light' })
  }
  await p.goto('about:blank')
  const icon = fs.readFileSync(path.join(root, 'public/icon.svg'), 'utf8')
  for (const s of [180, 192, 512]) {
    await p.setViewportSize({ width: s, height: s })
    await p.setContent('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>' + icon)
    await p.screenshot({
      omitBackground: true,
      path: path.join(root, 'public', s === 180 ? 'apple-touch-icon.png' : 'app-' + s + '.png'),
    })
  }
  await p.setViewportSize({ width: 1200, height: 630 })
  await p.goto(base, { waitUntil: 'networkidle' })
  await p.addStyleTag({
    content:
      '.public-header, .stack, .block, footer, .pitch .actions, .fine{display:none!important}.hero-inner{min-height:630px!important;width:1100px!important}.pitch:before{content:"DeskRelay";display:block;background:url(/icon.svg) no-repeat left center/45px;padding-left:56px;font-size:31px;font-weight:750;letter-spacing:-.04em;margin-bottom:40px}',
  })
  await p.screenshot({ path: path.join(root, 'public/social-preview.png') })
} finally {
  await browser.close()
  server.httpServer.close()
}
