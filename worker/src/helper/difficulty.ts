export function difficultyWording(difficulty: 'easy' | 'medium' | 'hard'): string {
  switch (difficulty) {
    case 'easy':
      return 'straightforward and suitable for general audiences';
    case 'medium':
      return 'moderately challenging and suitable for people with some knowledge of the subject';
    case 'hard':
      return 'obscure, nuanced, and suitable only for experts or enthusiasts';
  }
}
