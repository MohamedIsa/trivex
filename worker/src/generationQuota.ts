import type { Env } from './types/env';

const DAY_MS = 24 * 60 * 60 * 1000;
const COUNTER_KEY = 'generation-counter';

type Counter = {
  day: number;
  used: number;
  salt: string;
  networks: Record<string, number>;
};

async function networkKey(salt: string, address: string): Promise<string> {
  const input = new TextEncoder().encode(`${salt}:${address}`);
  const digest = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** One object serves all locations, so concurrent requests share one budget. */
export class GenerationQuota {
  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Env,
  ) {}

  async fetch(request: Request): Promise<Response> {
    const limit = Number(this.env.DAILY_GENERATION_LIMIT);
    const networkLimit = Number(this.env.DAILY_NETWORK_GENERATION_LIMIT);
    if (
      !Number.isSafeInteger(limit) || limit < 1 ||
      !Number.isSafeInteger(networkLimit) || networkLimit < 1
    ) {
      return new Response(null, { status: 503 });
    }

    const address = await request.text();
    const retryAfter = await this.state.storage.transaction(async (txn) => {
      const now = Date.now();
      const day = Math.floor(now / DAY_MS);
      const stored = await txn.get<Counter>(COUNTER_KEY);
      const counter = stored?.day === day ? stored : undefined;
      const used = counter?.used ?? 0;
      const secondsUntilReset = Math.ceil(((day + 1) * DAY_MS - now) / 1000);
      if (used >= limit) return secondsUntilReset;

      const salt = counter?.salt ?? crypto.randomUUID();
      const networks = counter?.networks ?? {};
      const network = await networkKey(salt, address);
      const networkUsed = networks[network] ?? 0;
      if (networkUsed >= networkLimit) return secondsUntilReset;

      networks[network] = networkUsed + 1;
      await txn.put<Counter>(COUNTER_KEY, { day, used: used + 1, salt, networks });
      return null;
    });

    return retryAfter === null
      ? new Response(null, { status: 204 })
      : new Response(null, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
  }
}
