import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import path from 'node:path'
import crypto from 'node:crypto'
const qa = path.join(process.env.TEMP, 'deskrelay-qa')
const { chromium } = await import(pathToFileURL(path.join(qa, 'node_modules/playwright-core/index.mjs')))
const root = path.resolve('jobcard-react-frontend')
const api = 'http://127.0.0.1:18765'
const server = await preview({
  configFile: false,
  root,
  preview: { host: '127.0.0.1', port: 4183, strictPort: true, proxy: { '/api': api } },
})
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })
p.setDefaultTimeout(12000)
const base = 'http://127.0.0.1:4183',
  pw = crypto.randomUUID()
// Never send a test form to a production URL, even if VITE_API_URL was set during the build.
await p
  .context()
  .route('**/*', (route) =>
    new URL(route.request().url()).origin === base ? route.continue() : route.abort(),
  )
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname)
})
const btn = (name) => p.getByRole('button', { name, exact: true }).first()
const link = (name) => p.getByRole('link', { name, exact: true }).first()
const field = (n) => p.locator('[name="' + n + '"]').first()
const input = (n, v) => field(n).fill(v)
const table = () => p.locator('table').waitFor()
const pop = () => p.locator('dialog').waitFor()
const view = async () => {
  await p.locator('tbody button').first().click()
  await pop()
}
async function check(label) {
  await p.addScriptTag({ path: path.join(qa, 'node_modules/axe-core/axe.min.js') })
  for (const mode of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme: mode })
    await p.waitForTimeout(150)
    const issues = await p.evaluate(async () =>
      (
        await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })
      ).violations.map((v) => [
        v.id,
        v.nodes.length,
        v.nodes[0].target,
        v.nodes[0].failureSummary.slice(0, 140),
      ]),
    )
    console.log(label, mode, JSON.stringify(issues))
    for (const width of [1440, 1081, 820, 390, 320]) {
      await p.setViewportSize({ width, height: width > 600 ? 900 : 844 })
      const full = await p.evaluate(() => document.documentElement.scrollWidth)
      if (full > width) console.log('overflow', label, width, full)
      if ((label === 'demo' || label === 'admin') && (width === 1440 || width === 390))
        await p.screenshot({ path: path.join(root, 'docs', label + '-' + mode + width + '.png') })
    }
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.emulateMedia({ colorScheme: 'light' })
}
async function signup(role) {
  if (role === 'officer') await link('Create account').click()
  else await p.goto(base + '/signup')
  await p.getByLabel('Account role').selectOption(role)
  await input('name', role === 'officer' ? 'Sam Lee' : role === 'user' ? 'Alex Morgan' : 'Dana Park')
  await input('email', role + '@example.com')
  await input('empId', 'SAMPLE-' + role)
  await input('group', 'Design')
  await input('password', pw)
  if (role === 'admin') await input('key', process.env.ADMIN_SIGNUP_KEY)
  await btn('Create account').click()
  await p.waitForURL(base + (role === 'user' ? '/dashboard' : '/admin'))
  await btn('Refresh records').waitFor()
}
async function login(role) {
  await p.goto(base + '/login')
  await p.getByLabel('Login type').selectOption(role)
  await input('email', role + '@example.com')
  await input('password', pw)
  await btn('Login').click()
  await p.waitForURL(base + '/' + (role === 'user' ? 'dashboard' : role))
}
async function logout() {
  await btn('Logout').click()
  await p.waitForURL(base + '/login')
  assert.equal(await p.evaluate(() => localStorage.getItem('accessToken')), null)
}
async function submit(first = false) {
  await link('New request').click()
  await input('division', 'Design')
  if (first) await check('job-form')
  await field('machineType').selectOption('Laptop')
  await p.getByLabel('VPN Setup').check()
  await input('additionalServices', 'Example issue')
  await btn('Submit request').click()
  await table()
}
async function save() {
  await btn('Save changes').click()
  await p.locator('dialog').waitFor({ state: 'detached' })
  await table()
}
try {
  await p.goto(base + '/admin')
  await p.waitForURL(base + '/login')
  await p.goto(base)
  await link('Features').click()
  await p.waitForURL(base + '/#features')
  await p.getByLabel('Color theme').selectOption('dark')
  await p.reload()
  assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark')
  await p.getByLabel('Color theme').selectOption('system')
  await p.setViewportSize({ width: 320, height: 720 })
  await btn('Navigation menu').click()
  await p.keyboard.press('Escape')
  assert.equal(await btn('Navigation menu').getAttribute('aria-expanded'), 'false')
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.goto(base)
  await btn('Try Live Demo').click()
  await table()
  await check('demo')
  const token = await p.evaluate(() => localStorage.getItem('accessToken'))
  for (const url of ['/user/jobs', '/admin/users', '/officer/jobs']) {
    const r = await p.request.get(api + '/api' + url, { headers: { Authorization: 'Bearer ' + token } })
    console.log(url, r.status())
    assert.equal(r.status(), 403)
  }
  console.log('demo blocked from all private role endpoints')
  await submit()
  await p.reload()
  await table()
  assert.equal(await p.locator('tbody tr').count(), 6)
  await p.getByLabel('Search records').fill('Printer')
  assert.equal(await p.locator('tbody tr').count(), 1)
  await p.getByLabel('Filter by status').selectOption('COMPLETED')
  await btn('Clear filters').click()
  await submit()
  await btn('Next page').click()
  assert.equal(await p.locator('tbody tr').count(), 1)
  await btn('Previous page').click()
  await view()
  await check('job-card')
  await p.pdf({ path: path.join(qa, 'print.pdf'), format: 'A4', preferCSSPageSize: true })
  await btn('Close dialog').click()
  await p.setViewportSize({ width: 320, height: 720 })
  await btn('Open navigation').click()
  await pop()
  await p.locator('dialog').getByText('Requests', { exact: true }).click()
  await table()
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.goto(base + '/admin')
  await p.getByText('403').waitFor()
  await p.goto(base + '/dashboard')
  await table()
  await logout()
  const expired = await p.request.get(api + '/api/demo/jobs', {
    headers: { Authorization: 'Bearer ' + token },
  })
  assert.equal(expired.status(), 401)
  console.log('PASS demo, creation, refresh, filters, PDF generation, drawer, route guard, logout')
  await signup('user')
  await submit(true)
  await logout()
  await signup('admin')
  await table()
  await signup('officer')
  await table()
  await logout()
  await login('admin')
  await table()
  await check('admin')
  await link('Users').click()
  await table()
  assert.equal(await p.locator('tbody tr').count(), 1)
  await view()
  await input('group', 'Engineering')
  await save()
  await link('Officers').click()
  await table()
  assert.equal(await p.locator('tbody tr').count(), 1)
  await link('Overview').click()
  await table()
  await view()
  await field('assignedTo').selectOption({ value: 'Sam Lee' })
  await field('priority').selectOption('HIGH')
  assert.equal(await field('assignedTo').inputValue(), 'Sam Lee')
  await save()
  await logout()
  await login('officer')
  await table()
  await check('officer')
  await view()
  await field('status').selectOption('PROCESSING')
  await save()
  await view()
  await field('status').selectOption('REJECTED')
  await input('notes', 'Please include serial number')
  await save()
  await logout()
  await login('user')
  await table()
  await view()
  await p.getByText('Please include serial number').waitFor()
  await btn('Close dialog').click()
  await logout()
  await login('officer')
  await table()
  await view()
  await field('status').selectOption('COMPLETED')
  await input('notes', 'VPN configured')
  await save()
  await logout()
  await login('user')
  await table()
  await view()
  await p.getByText('VPN configured').waitFor()
  await btn('Close dialog').click()
  await p.evaluate(() => localStorage.setItem('accessToken', 'expired-test'))
  await p.reload()
  await table()
  await p.route('**/api/user/jobs', (route) => route.abort())
  await btn('Refresh records').click()
  await btn('Retry').waitFor()
  await p.unroute('**/api/user/jobs')
  await btn('Retry').click()
  await table()
  await logout()
  await login('admin')
  await table()
  await view()
  await btn('Delete').click()
  await btn('Cancel').click()
  await btn('Delete').click()
  await btn('Confirm deletion').click()
  await p.getByText('Nothing here yet').waitFor()
  await logout()
  console.log(
    'PASS registration, login, directories, assignment, processing, rejection, remarks, completion, refresh, network recovery',
  )
  assert.deepEqual(errors, [])
} catch (e) {
  console.log('FAILED', p.url(), errors)
  throw e
} finally {
  await browser.close()
  server.httpServer.close()
}
