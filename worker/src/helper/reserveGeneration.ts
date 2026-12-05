import type { Env } from '../types/env';
import { errorResponse } from './error';

// The burst binding uses a 60-second window in wrangler.toml.
const BURST_RETRY_SECONDS = '60';

function limited(message: string, retryAfter: string): Response {
  return errorResponse(message, true, 429, {
    'Retry-After': retryAfter,
    'Access-Control-Expose-Headers': 'Retry-After',
  });
}

export async function reserveGeneration(request: Request, env: Env): Promise<Response | null> {
  try {
    // Cloudflare supplies the address. The app has no authenticated player ID.
    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.GENERATION_RATE_LIMIT.limit({ key });
    if (!success) {
      return limited('Too many question requests. Wait about a minute and retry.', BURST_RETRY_SECONDS);
    }

    const quota = env.GENERATION_QUOTA.getByName('daily');
    const result = await quota.fetch('https://quota.internal/reserve', { method: 'POST', body: key });
    if (result.status === 204) return null;
    if (result.status === 429) {
      const retryAfter = result.headers.get('Retry-After');
      if (retryAfter) {
        return limited('Daily question limit reached. Try again after the daily reset.', retryAfter);
      }
    }
  } catch {
    // Fail closed when a binding is unavailable.
  }

  return errorResponse('Question generation is temporarily unavailable. Try again shortly.', true, 503);
}
