import type { Question } from '../types/question';

export function isValidQuestion(q: unknown): q is Question {
  if (typeof q !== 'object' || q === null) return false;
  const obj = q as Record<string, unknown>;
  if (typeof obj['id'] !== 'string') return false;
  if (typeof obj['question'] !== 'string' || obj['question'].trim() === '') return false;
  if (
    !Array.isArray(obj['options']) ||
    obj['options'].length !== 4 ||
    !(obj['options'] as unknown[]).every((o) => typeof o === 'string' && (o as string).trim() !== '')
  )
    return false;

  // Reject single-character options or bare A/B/C/D labels (BUG-011)
  const labelPattern = /^[A-D]\.?$/;
  if (
    (obj['options'] as string[]).some((o) => o.trim().length <= 1 || labelPattern.test(o.trim()))
  )
    return false;
  if (
    typeof obj['correctIndex'] !== 'number' ||
    !Number.isInteger(obj['correctIndex']) ||
    (obj['correctIndex'] as number) < 0 ||
    (obj['correctIndex'] as number) > 3
  )
    return false;
  if (typeof obj['explanation'] !== 'string' || obj['explanation'].trim() === '') return false;

  // timeLimit: default to 15 if missing or out of range (10–30)
  const rawLimit = obj['timeLimit'];
  if (typeof rawLimit !== 'number' || !Number.isInteger(rawLimit) || rawLimit < 10 || rawLimit > 30) {
    (obj as Record<string, unknown>)['timeLimit'] = 15;
  }

  return true;
}
