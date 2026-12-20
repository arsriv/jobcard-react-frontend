import test from 'node:test'
import assert from 'node:assert/strict'
import { filterRecords } from '../src/utils/filter.js'
import axios from 'axios'
import api, { userAPI, demoAPI } from '../src/services/api.js'

test('search and filters use the same record set without mutating it', () => {
  const fixtures = [
    { id: 'IT-31', status: 'PROCESSING', priority: 'HIGH', services: ['VPN Setup'] },
    { id: 'IT-30', status: 'COMPLETED', priority: 'LOW', notes: 'VPN installed' },
  ]
  assert.deepEqual(filterRecords(fixtures, ' vpn ', 'PROCESSING', 'HIGH'), [fixtures[0]])
  assert.deepEqual(filterRecords(fixtures, 'IT-30', 'COMPLETED', 'HIGH'), [])
  assert.equal(filterRecords(fixtures).length, 2)
})

test('two protected requests share one refresh and retry with the rotated token', async (t) => {
  const store = new Map([
    ['accessToken', 'past'],
    ['refreshToken', 'old'],
  ])
  globalThis.localStorage = { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) }
  const adapter = api.defaults.adapter
  t.after(() => {
    api.defaults.adapter = adapter
    delete globalThis.localStorage
  })
  const refresh = t.mock.method(axios, 'post', async () => {
    await new Promise((res) => setTimeout(res, 10))
    return { data: { data: { accessToken: 'new', refreshToken: 'rotated' } } }
  })
  api.defaults.adapter = async (config) => {
    if (config.headers.Authorization === 'Bearer new') return { config, status: 200 }
    throw Object.assign(Error('expired'), { config, response: { status: 401 } })
  }
  await Promise.all([userAPI.getJobs(), userAPI.getJob('example')])
  assert.equal(refresh.mock.callCount(), 1)
  assert.equal(store.get('refreshToken'), 'rotated')
})

test('all demo operations use the isolated job API', async (t) => {
  const adapter = api.defaults.adapter
  globalThis.localStorage = { getItem: () => null }
  t.after(() => {
    api.defaults.adapter = adapter
    delete globalThis.localStorage
  })
  api.defaults.adapter = async (config) => ({ config, status: 200 })
  for (const response of await Promise.all([
    demoAPI.getJobs(),
    demoAPI.submitJob({}),
    demoAPI.getJob('1'),
  ]))
    assert.match(response.config.url, /^\/demo\/jobs/)
})
