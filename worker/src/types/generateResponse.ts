import type { Question } from './question';

export interface GenerateResponse {
  questions: Question[];
  language: 'en' | 'ar';
}
