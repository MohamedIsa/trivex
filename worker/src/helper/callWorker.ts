import type { Env } from '../types/env';
import type { Question } from '../types/question';
import type { WorkersAIResponse } from '../types/workerAIRespoinse';
import { LLMError } from '../types/llmError';
import { log } from './log';
import { buildSystemPrompt, buildUserPrompt } from './prompt';

export async function callWorkersAI(
  env: Env,
  model: string,
  topic: string,
  difficulty: 'easy' | 'medium' | 'hard',
  count: number,
  language: 'en' | 'ar',
  excludeQuestions: string[] = [],
  requestId: string = '',
): Promise<Question[]> {
  const prompt = buildUserPrompt(topic, difficulty, count, language, excludeQuestions);

  log({ requestId, event: 'llm_start', model, promptLength: prompt.length });
  const llmStart = Date.now();

  let aiResponse: unknown;
  try {
    aiResponse = await env.AI.run(model as Parameters<Ai['run']>[0], {
      messages: [
        { role: 'system', content: buildSystemPrompt(language) },
        { role: 'user', content: prompt },
      ],
      max_tokens: 4096,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log({ requestId, event: 'llm_error', error: msg });
    throw new LLMError(`Workers AI runtime error: ${msg}`, 502);
  }

  const raw = aiResponse as WorkersAIResponse;
  const output = raw?.response ?? raw?.choices?.[0]?.message?.content;

  // Some models hand back the JSON already parsed.
  if (output && typeof output === 'object') {
    log({ requestId, event: 'llm_done', durationMs: Date.now() - llmStart, responseType: 'object' });
    return (output as { questions: Question[] }).questions;
  }

  const content = output;
  log({ requestId, event: 'llm_done', durationMs: Date.now() - llmStart, responseLength: typeof content === 'string' ? content.length : 0 });

  if (!content || typeof content !== 'string') {
    log({ requestId, event: 'llm_unexpected_shape', raw: JSON.stringify(aiResponse).slice(0, 500) });
    throw new LLMError('Empty or unexpected response from Workers AI', 502);
  }

  // Attempt direct JSON.parse; fall back to stripping markdown fences
  let parsed: { questions: Question[] };
  try {
    parsed = JSON.parse(content) as { questions: Question[] };
  } catch {
    const cleaned = content
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim();
    parsed = JSON.parse(cleaned) as { questions: Question[] };
  }
  return parsed.questions;
}
