export interface Env {
  AI: Ai;
  LLM_MODEL?: string;
  GENERATION_RATE_LIMIT: RateLimit;
  GENERATION_QUOTA: DurableObjectNamespace;
  DAILY_GENERATION_LIMIT: string;
  DAILY_NETWORK_GENERATION_LIMIT: string;
}
