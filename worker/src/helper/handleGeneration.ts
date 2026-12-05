import type { Env } from '../types/env';
import type { GenerateRequest } from '../types/generateRequest';
import type { GenerateResponse } from '../types/generateResponse';
import { LLMError } from '../types/llmError';
import { corsResponse } from './cors';
import { errorResponse } from './error';
import { log, LOG_TOPIC_MAX } from './log';
import { detectLanguage } from './languageDetectiopn';
import { withTimeout } from './timeout';
import { callWorkersAI } from './callWorker';
import { isValidQuestion } from './isValidQuestion';
import { reserveGeneration } from './reserveGeneration';

const MAX_BODY_BYTES = 64 * 1024;
const MAX_TOPIC_BYTES = 1024;
const MAX_EXCLUSION_BYTES = 2048;
const MAX_TOTAL_EXCLUSION_BYTES = 16 * 1024;
const MAX_EXCLUSION_COUNT = 50;

async function readBoundedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return '';

  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();

      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function handleGenerate(request: Request, env: Env): Promise<Response> {
  const requestId = crypto.randomUUID().slice(0, 8);
  const requestStart = Date.now();

  try {
    // ── Parse + validate request body ───────────────────────────────────────
    let body: Partial<GenerateRequest>;
    try {
      const text = await readBoundedBody(request);
      if (text === null) return errorResponse('Request body exceeds 64 KiB', false, 413);

      const parsed: unknown = JSON.parse(text);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return errorResponse('Request body must be a JSON object', false, 400);
      }
      body = parsed as Partial<GenerateRequest>;
    } catch {
      log({ requestId, event: 'error', message: 'Invalid JSON in request body', statusCode: 400 });
      return errorResponse('Invalid JSON in request body', false, 400);
    }

    const { difficulty, count } = body;
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';

    if (!topic) {
      log({ requestId, event: 'error', message: 'Missing or empty topic', statusCode: 400 });
      return errorResponse('Missing or empty "topic" field', false, 400);
    }

    const encoder = new TextEncoder();
    if (encoder.encode(topic).byteLength > MAX_TOPIC_BYTES) {
      return errorResponse('Topic exceeds 1024 UTF-8 bytes', false, 400);
    }

    // The app sends history oldest-first. Keep recent exclusions within both
    // budgets so old saved history cannot prevent a round from starting.
    const rawExclude = Array.isArray(body.excludeQuestions) ? body.excludeQuestions : [];
    const excludeQuestions: string[] = [];
    let totalExclusionBytes = 0;
    for (let index = rawExclude.length - 1; index >= 0; index--) {
      const entry: unknown = rawExclude[index];
      const question = typeof entry === 'string' ? entry.trim() : '';
      if (!question) continue;

      const bytes = encoder.encode(question).byteLength;
      if (bytes > MAX_EXCLUSION_BYTES || totalExclusionBytes + bytes > MAX_TOTAL_EXCLUSION_BYTES) continue;

      excludeQuestions.push(question);
      totalExclusionBytes += bytes;
      if (excludeQuestions.length === MAX_EXCLUSION_COUNT) break;
    }

    const validDifficulties = ['easy', 'medium', 'hard'];
    const normalizedDifficulty =
      typeof difficulty === 'string' && validDifficulties.includes(difficulty.toLowerCase())
        ? (difficulty.toLowerCase() as 'easy' | 'medium' | 'hard')
        : 'medium';

    // Cap count between 1 and 20 server-side
    const safeCount = Math.min(Math.max(1, Number(count) || 10), 20);

    // ── Auto-detect language from topic text ────────────────────
    const language = detectLanguage(topic);

    const limitResponse = await reserveGeneration(request, env);
    if (limitResponse) {
      log({ requestId, event: 'generation_limited', statusCode: limitResponse.status });
      return limitResponse;
    }

    // ── Log: request received ─────────────────────────────────────────────
    log({
      requestId,
      event: 'request',
      topic: topic.slice(0, LOG_TOPIC_MAX),
      difficulty: normalizedDifficulty,
      language,
      count: safeCount,
    });

    // ── Call Workers AI with 42s timeout ─────────────────────────────────
    const model = env.LLM_MODEL ?? '@cf/qwen/qwen3-30b-a3b-fp8';
    const timeoutError = new LLMError('LLM API timeout', 504);
    const questions = await withTimeout(
      callWorkersAI(env, model, topic, normalizedDifficulty, safeCount, language, excludeQuestions, requestId),
      42000, // must stay below the app's kFetchTimeout (45s)
      timeoutError,
    );

    // ── Validate response shape ────────────────────────────────
    const validQuestions = Array.isArray(questions) ? questions.filter(isValidQuestion) : [];
    const received = Array.isArray(questions) ? questions.length : 0;
    const valid = validQuestions.length;
    const rejected = received - valid;

    log({ requestId, event: 'validation', received, valid, rejected });

    // The LLM sometimes over-generates; only fail when too few survive validation.
    if (valid < safeCount) {
      log({ requestId, event: 'error', message: 'Invalid question format from LLM', statusCode: 422 });
      return errorResponse('Invalid question format from LLM', true, 422);
    }

    const responseBody: GenerateResponse = { questions: validQuestions.slice(0, safeCount), language };
    const totalDurationMs = Date.now() - requestStart;
    log({ requestId, event: 'response', statusCode: 200, totalDurationMs });
    return corsResponse(JSON.stringify(responseBody), 200);
  } catch (err) {
    const totalDurationMs = Date.now() - requestStart;
    // Never let an unhandled error escape as a naked 500
    if (err instanceof LLMError) {
      const statusCode = err.statusCode === 504 ? 504 : 502;
      const message = err.statusCode === 504 ? 'LLM API timeout' : 'LLM API unavailable';
      log({ requestId, event: 'error', message, statusCode, totalDurationMs });
      return errorResponse(message, true, statusCode);
    }
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    log({
      requestId,
      event: 'error',
      message,
      statusCode: 500,
      rawResponse: String(err).slice(0, 200),
      totalDurationMs,
    });
    return errorResponse(message, true, 500);
  }
}
