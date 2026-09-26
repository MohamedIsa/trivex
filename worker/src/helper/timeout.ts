export function withTimeout<T>(promise: Promise<T>, ms: number, timeoutError: Error): Promise<T> {
  const timer = new Promise<never>((_, reject) =>
    setTimeout(() => reject(timeoutError), ms),
  );
  return Promise.race([promise, timer]);
}
