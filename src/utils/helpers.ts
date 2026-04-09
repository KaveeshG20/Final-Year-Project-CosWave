export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function delay(ms = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
