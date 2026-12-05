import type { Env } from './types/env';
import { CORS_HEADERS } from './helper/cors';
import { errorResponse } from './helper/error';
import { handleGenerate } from './helper/handleGeneration';

export { GenerationQuota } from './generationQuota';

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // ── CORS preflight ──────────────────────────────────────────────────────
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // ── Route: POST /generate ───────────────────────────────────────────────
    if (url.pathname === '/generate' && request.method === 'POST') {
      return handleGenerate(request, env);
    }

    // ── 404 for everything else ─────────────────────────────────────────────
    return errorResponse('Not found', false, 404);
  },
};
