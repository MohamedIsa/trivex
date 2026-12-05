const assert = require('node:assert/strict');
const { test } = require('node:test');
const { GenerationQuota } = require('../.test-build/generationQuota.js');

function reservation(address) {
  return new Request('https://quota.internal/reserve', { method: 'POST', body: address });
}

function quotaState() {
  const values = new Map();
  let pending = Promise.resolve();
  return {
    storage: {
      transaction(fn) {
        const result = pending.then(() => fn({
          get: async (key) => values.get(key),
          put: async (key, value) => { values.set(key, value); },
        }));
        pending = result.catch(() => {});
        return result;
      },
    },
  };
}

test('concurrent reservations share a persistent daily limit that resets at midnight UTC', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-05T23:58:00Z') });
  const state = quotaState();
  const env = { DAILY_GENERATION_LIMIT: '2', DAILY_NETWORK_GENERATION_LIMIT: '2' };
  const quota = new GenerationQuota(state, env);
  const responses = await Promise.all(
    ['192.0.2.1', '192.0.2.2', '192.0.2.3'].map((address) => quota.fetch(reservation(address))),
  );
  assert.deepEqual(responses.map((response) => response.status), [204, 204, 429]);
  assert.equal(responses[2].headers.get('Retry-After'), '120');

  const restarted = new GenerationQuota(state, env);
  assert.equal((await restarted.fetch(reservation('192.0.2.1'))).status, 429);
  t.mock.timers.setTime(Date.parse('2026-12-06T00:00:00Z'));
  assert.equal((await restarted.fetch(reservation('192.0.2.1'))).status, 204);
});

test('a network at its daily cap leaves reservations available for other networks', async () => {
  const quota = new GenerationQuota(quotaState(), {
    DAILY_GENERATION_LIMIT: '2',
    DAILY_NETWORK_GENERATION_LIMIT: '1',
  });
  assert.equal((await quota.fetch(reservation('192.0.2.1'))).status, 204);
  assert.equal((await quota.fetch(reservation('192.0.2.1'))).status, 429);
  assert.equal((await quota.fetch(reservation('192.0.2.2'))).status, 204);
});

test('an invalid daily limit fails closed', async () => {
  const quota = new GenerationQuota(quotaState(), {
    DAILY_GENERATION_LIMIT: '2',
    DAILY_NETWORK_GENERATION_LIMIT: 'invalid',
  });
  assert.equal((await quota.fetch(reservation('192.0.2.1'))).status, 503);
});
