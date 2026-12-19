import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import api, { authAPI } from '../src/services/api.js';

test('public credential failures never refresh, protected requests still refresh', async (t) => {
  const storage = new Map([['accessToken', 'old'], ['refreshToken', 'refresh']]);
  globalThis.localStorage = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  const adapter = api.defaults.adapter;
  t.after(() => {
    api.defaults.adapter = adapter;
    delete globalThis.localStorage;
  });
  const refresh = t.mock.method(axios, 'post', async () => ({
    data: { data: { accessToken: 'new', refreshToken: 'rotated' } }
  }));
  const headers = [];
  api.defaults.adapter = async config => {
    headers.push(config.headers.Authorization);
    if (config._retry) return { config, status: 200 };
    throw Object.assign(new Error('Unauthorized'), { config, response: { status: 401 } });
  };
  await assert.rejects(authAPI.login({}), /Unauthorized/);
  await assert.rejects(authAPI.resetPassword({}, 'USER'), /Unauthorized/);
  assert.equal(refresh.mock.callCount(), 0);
  await authAPI.officerSignup({});
  assert.equal(refresh.mock.callCount(), 1);
  assert.deepEqual(headers, [undefined, undefined, 'Bearer old', 'Bearer new']);
});
