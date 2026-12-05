const assert = require('node:assert/strict');
const { test } = require('node:test');
const worker = require('../.test-build/index.js').default;

const endpoint = 'https://trivex.test/generate';
const availableQuota = {
  GENERATION_RATE_LIMIT: { async limit() { return { success: true }; } },
  GENERATION_QUOTA: {
    getByName() {
      return { async fetch() { return new Response(null, { status: 204 }); } };
    },
  },
};

function request(body) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function assertRejected(input, status, message) {
  const response = await worker.fetch(input, {
    AI: { run: () => assert.fail('Invalid inputs must not reach Workers AI') },
  });
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), { error: message, retryable: false });
}

test('rejects an oversized streamed body without a Content-Length header', async () => {
  const input = new Request(endpoint, {
    method: 'POST',
    duplex: 'half',
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(32 * 1024));
        controller.enqueue(new Uint8Array(32 * 1024 + 1));
        controller.close();
      },
    }),
  });
  assert.equal(input.headers.has('Content-Length'), false);
  await assertRejected(input, 413, 'Request body exceeds 64 KiB');
});

test('rejects a JSON body that is not an object', async () => {
  await assertRejected(request(null), 400, 'Request body must be a JSON object');
});

test('rejects a topic that exceeds the prompt budget', async () => {
  await assertRejected(
    request({ topic: 'a'.repeat(1025) }),
    400,
    'Topic exceeds 1024 UTF-8 bytes',
  );
});

const samples = [
  {
    language: 'en',
    topic: 'Geography',
    seen: 'What is the capital of Bahrain?',
    question: 'What is the capital of France?',
    options: ['Paris', 'Manama', 'Cairo', 'Doha'],
    explanation: 'Paris is the capital of France.',
  },
  {
    language: 'ar',
    topic: 'الجغرافيا',
    seen: 'ما عاصمة البحرين؟',
    question: 'ما عاصمة فرنسا؟',
    options: ['باريس', 'المنامة', 'القاهرة', 'الدوحة'],
    explanation: 'باريس هي عاصمة فرنسا.',
  },
];

test('drops an oversized Arabic exclusion and continues using the remaining history', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const oversized = 'ب'.repeat(1025);
  const { language, topic, seen, ...sample } = samples[1];
  const question = { ...sample, id: '1', correctIndex: 0, timeLimit: 15 };
  const response = await worker.fetch(request({ topic, count: 1, excludeQuestions: [oversized, seen] }), {
    ...availableQuota,
    AI: { async run(_model, input) {
      assert.ok(input.messages[1].content.includes(seen));
      assert.ok(!input.messages[1].content.includes('ب'.repeat(512)));
      return { response: { questions: [question] } };
    } },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { questions: [question], language });
});

test('trims over-budget history and keeps the most recent questions', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const history = Array.from({ length: 9 }, (_, index) => `${index}-${'ب'.repeat(1023)}`);
  const { language, topic, seen: _seen, ...sample } = samples[1];
  const question = { ...sample, id: '1', correctIndex: 0, timeLimit: 15 };
  const response = await worker.fetch(request({ topic, count: 1, excludeQuestions: history }), {
    ...availableQuota,
    AI: { async run(_model, input) {
      const prompt = input.messages[1].content;
      assert.ok(!prompt.includes(history[0]));
      for (const recent of history.slice(1)) assert.ok(prompt.includes(recent));
      return { response: { questions: [question] } };
    } },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { questions: [question], language });
});

for (const { language, topic, seen, ...sample } of samples) {
  test(`accepts a normal ${language} request with question history`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const question = {
      ...sample,
      id: '1',
      correctIndex: 0,
      timeLimit: 15,
    };
    const run = t.mock.fn(async (_model, input) => {
      assert.ok(input.messages[1].content.includes(topic));
      assert.ok(input.messages[1].content.includes(seen));
      return { response: { questions: [question] } };
    });
    const response = await worker.fetch(
      request({ topic, difficulty: 'medium', count: 1, excludeQuestions: [seen] }),
      { ...availableQuota, AI: { run } },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { questions: [question], language });
    assert.equal(run.mock.callCount(), 1);
  });
}

test('a burst limit returns 429 and skips the shared quota and AI', async () => {
  const input = request({ topic: 'Geography', count: 6 });
  input.headers.set('CF-Connecting-IP', '192.0.2.10');
  input.headers.set('X-Forwarded-For', '192.0.2.11');
  const response = await worker.fetch(input, {
    GENERATION_RATE_LIMIT: { async limit({ key }) {
      assert.equal(key, '192.0.2.10');
      return { success: false };
    } },
    GENERATION_QUOTA: { getByName: () => assert.fail('Burst rejects must skip the daily quota') },
    AI: { run: () => assert.fail('Burst rejects must skip inference') },
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Retry-After'), '60');
  assert.equal(response.headers.get('Access-Control-Expose-Headers'), 'Retry-After');
  assert.equal((await response.json()).retryable, true);
});

test('a daily limit returns 429 with its remaining reset time and skips AI', async () => {
  const input = request({ topic: 'الجغرافيا', count: 6 });
  input.headers.set('CF-Connecting-IP', '192.0.2.10');
  const response = await worker.fetch(input, {
    ...availableQuota,
    GENERATION_QUOTA: { getByName(name) {
      assert.equal(name, 'daily');
      return { async fetch(_url, init) {
        assert.equal(init.body, '192.0.2.10');
        return new Response(null, { status: 429, headers: { 'Retry-After': '90' } });
      } };
    } },
    AI: { run: () => assert.fail('Daily rejects must skip inference') },
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Retry-After'), '90');
  assert.equal((await response.json()).retryable, true);
});

test('an unavailable quota returns a structured 503 and skips AI', async () => {
  const response = await worker.fetch(request({ topic: 'Geography', count: 6 }), {
    ...availableQuota,
    GENERATION_QUOTA: { getByName() { throw new Error('Storage unavailable'); } },
    AI: { run: () => assert.fail('An unavailable guard must skip inference') },
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).retryable, true);
});
