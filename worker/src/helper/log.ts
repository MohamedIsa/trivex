export const LOG_TOPIC_MAX = 100;

/** Emit a single structured JSON log line via console.log. */
export function log(fields: Record<string, unknown>): void {
  console.log(JSON.stringify(fields));
}
