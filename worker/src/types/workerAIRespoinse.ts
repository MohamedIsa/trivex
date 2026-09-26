/**
 * Workers AI output shapes: legacy models return `response` (a string, or an
 * already-parsed object when the output is JSON); OpenAI-compatible models
 * (e.g. GLM) return `choices[0].message.content`.
 */
export interface WorkersAIResponse {
  response?: unknown;
  choices?: { message?: { content?: unknown } }[];
}
