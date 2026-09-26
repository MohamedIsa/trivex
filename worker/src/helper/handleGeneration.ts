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

export async function handleGenerate(request: Request, env: Env): Promise<Response> {
  const requestId = crypto.randomUUID().slice(0, 8);
  const requestStart = Date.now();

  try {
    // ── Parse + validate request body ───────────────────────────────────────
    let body: GenerateRequest;
    try {
      body = (await request.json()) as GenerateRequest;
    } catch {
      log({ requestId, event: 'error', message: 'Invalid JSON in request body', statusCode: 400 });
      return errorResponse('Invalid JSON in request body', false, 400);
    }

    const { topic, difficulty, count } = body;

    if (!topic || typeof topic !== 'string' || topic.trim() === '') {
      log({ requestId, event: 'error', message: 'Missing or empty topic', statusCode: 400 });
      return errorResponse('Missing or empty "topic" field', false, 400);
    }

    const validDifficulties = ['easy', 'medium', 'hard'];
    const normalizedDifficulty =
      typeof difficulty === 'string' && validDifficulties.includes(difficulty.toLowerCase())
        ? (difficulty.toLowerCase() as 'easy' | 'medium' | 'hard')
        : 'medium';

    // Cap count between 1 and 20 server-side
    const safeCount = Math.min(Math.max(1, Number(count) || 10), 20);

    // ── Auto-detect language from topic text ────────────────────
    const language = detectLanguage(topic.trim());

    // ── Log: request received ─────────────────────────────────────────────
    log({
      requestId,
      event: 'request',
      topic: topic.trim().slice(0, LOG_TOPIC_MAX),
      difficulty: normalizedDifficulty,
      language,
      count: safeCount,
    });

    // ── Validate + cap excludeQuestions ──────────────────────────────────
    const rawExclude = Array.isArray(body.excludeQuestions) ? body.excludeQuestions : [];
    const excludeQuestions: string[] = rawExclude
      .filter((q: unknown): q is string => typeof q === 'string' && q.trim() !== '')
      .slice(0, 50);

    // ── Call Workers AI with 42s timeout ─────────────────────────────────
    const model = env.LLM_MODEL ?? '@cf/qwen/qwen3-30b-a3b-fp8';
    const timeoutError = new LLMError('LLM API timeout', 504);
    const questions = await withTimeout(
      callWorkersAI(env, model, topic.trim(), normalizedDifficulty, safeCount, language, excludeQuestions, requestId),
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
