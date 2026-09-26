export function detectLanguage(topic: string): 'en' | 'ar' {
  return /[\u0600-\u06FF]/.test(topic) ? 'ar' : 'en';
}
