import type { Env } from './types/env';

const DAY_MS = 24 * 60 * 60 * 1000;
const COUNTER_KEY = 'generation-counter';

type Counter = { day: number; used: number };

/** One object serves all locations, so concurrent requests share one budget. */
export class GenerationQuota {
  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Env,
  ) {}

  async fetch(): Promise<Response> {
    const limit = Number(this.env.DAILY_GENERATION_LIMIT);
    if (!Number.isSafeInteger(limit) || limit < 1) {
      return new Response(null, { status: 503 });
    }

    const retryAfter = await this.state.storage.transaction(async (txn) => {
      const now = Date.now();
      const day = Math.floor(now / DAY_MS);
      const counter = await txn.get<Counter>(COUNTER_KEY);
      const used = counter?.day === day ? counter.used : 0;

      if (used >= limit) {
        return Math.ceil(((day + 1) * DAY_MS - now) / 1000);
      }

      await txn.put<Counter>(COUNTER_KEY, { day, used: used + 1 });
      return null;
    });

    return retryAfter === null
      ? new Response(null, { status: 204 })
      : new Response(null, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
  }
}
