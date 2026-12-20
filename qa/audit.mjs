import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
const qa = path.join(process.env.TEMP, 'deskrelay-qa')
const mod = (lib) => import(pathToFileURL(path.join(qa, 'node_modules', lib)))
const { default: lh } = await mod('lighthouse/core/index.js')
const { default: desktop } = await mod('lighthouse/core/config/desktop-config.js')
const chrome = await mod('chrome-launcher/dist/index.js')
const before = process.argv.includes('--before')
const server = await preview({
  configFile: false,
  root: path.resolve('jobcard-react-frontend'),
  build: { outDir: before ? 'dist/check-live' : 'dist' },
  preview: { host: '127.0.0.1', port: 4179, strictPort: true },
})
const browser = await chrome.launch({
  chromePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  chromeFlags: ['--headless=new', '--disable-background-networking', '--no-first-run'],
})
try {
  for (const route of before ? ['login'] : ['', 'login'])
    for (const mode of ['mobile', 'desktop']) {
      const { lhr: r } = await lh(
        'http://127.0.0.1:4179/' + route,
        {
          port: browser.port,
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        },
        mode === 'desktop' ? desktop : undefined,
      )
      const name = (before ? 'before' : 'after') + '-' + (route || 'home') + '-' + mode
      fs.writeFileSync(path.join(qa, name + '.json'), JSON.stringify(r))
      console.log(
        name,
        Object.values(r.categories).map((c) => Math.round(c.score * 100)),
        ...['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time'].map(
          (k) => r.audits[k].displayValue,
        ),
        Object.keys(r.audits)
          .filter((k) => r.audits[k].score === 0)
          .join(','),
      )
    }
} finally {
  await browser.kill()
  server.httpServer.close()
}
