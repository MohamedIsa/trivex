export interface GenerateRequest {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  excludeQuestions?: string[];
}
