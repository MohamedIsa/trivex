const assert = require('node:assert/strict');
const { test } = require('node:test');
const worker = require('../.test-build/index.js').default;

const endpoint = 'https://trivex.test/generate';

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

test('checks individual exclusions in UTF-8 bytes', async () => {
  await assertRejected(
    request({ topic: 'Geography', excludeQuestions: ['ب'.repeat(1025)] }),
    400,
    'An excluded question exceeds 2048 UTF-8 bytes',
  );
});

test('rejects exclusions over the combined budget', async () => {
  await assertRejected(
    request({ topic: 'Geography', excludeQuestions: Array(9).fill('a'.repeat(2048)) }),
    400,
    'Excluded questions exceed 16 KiB of UTF-8 text',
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
      { AI: { run } },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { questions: [question], language });
    assert.equal(run.mock.callCount(), 1);
  });
}
