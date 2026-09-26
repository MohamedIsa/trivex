import { difficultyWording } from './difficulty';

export function buildSystemPrompt(language: 'en' | 'ar'): string {
  const base =
    'You are a trivia question generator. ' +
    'You MUST return ONLY a raw JSON object — absolutely no markdown code fences, no backticks, no prose, no commentary. ' +
    'Your entire response must be valid JSON that can be passed directly to JSON.parse().';

  if (language === 'ar') {
    return (
      base +
      ' Generate the question text, all 4 options, and the explanation entirely in Modern Standard Arabic (فصحى). ' +
      'Numbers (correctIndex, timeLimit) must remain integers — do not translate them.'
    );
  }
  return base;
}

export function buildUserPrompt(
  topic: string,
  difficulty: 'easy' | 'medium' | 'hard',
  count: number,
  language: 'en' | 'ar',
  excludeQuestions: string[] = [],
): string {
  const langInstruction =
    language === 'ar'
      ? 'Write the question, options, and explanation in Modern Standard Arabic (فصحى). '
      : '';

  let exclusionBlock = '';
  if (excludeQuestions.length > 0) {
    const capped = excludeQuestions.slice(0, 50);
    const bullets = capped.map((q) => `- ${q}`).join('\n');
    exclusionBlock =
      '\n\nDo NOT generate any of the following questions that have already been asked:\n' +
      bullets +
      '\n';
  }

  return (
    `Generate ${count} trivia questions about "${topic}" at ${difficulty} difficulty ` +
    `(${difficultyWording(difficulty)}). ` +
    langInstruction +
    'Return a JSON object with this exact shape:\n' +
    '{\n' +
    '  "questions": [\n' +
    '    {\n' +
    '      "id": "1",\n' +
    '      "question": "What is the capital of France?",\n' +
    '      "options": ["Paris", "London", "Berlin", "Madrid"],\n' +
    '      "correctIndex": 0,\n' +
    '      "explanation": "Paris has been the capital of France since the 10th century.",\n' +
    '      "timeLimit": 15\n' +
    '    }\n' +
    '  ]\n' +
    '}\n' +
    'Rules:\n' +
    '- Each option must be a complete, meaningful answer — never a single letter, never "A", "B", "C", or "D"\n' +
    '- WRONG: "options": ["A", "B", "C", "D"] — RIGHT: "options": ["Paris", "London", "Berlin", "Madrid"]\n' +
    '- options must be an array of exactly 4 non-empty strings containing full answer text\n' +
    '- correctIndex must be an integer 0, 1, 2, or 3 pointing to the correct option\n' +
    '- explanation must be a non-empty string explaining why the answer is correct\n' +
    '- id must be a string ("1", "2", …)\n' +
    '- timeLimit must be an integer between 10 and 30 representing how many seconds a player needs to answer this question fairly\n' +
    `- Generate exactly ${count} questions` +
    exclusionBlock
  );
}
