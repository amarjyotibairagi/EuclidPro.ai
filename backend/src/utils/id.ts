export function createId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 7);
  return `${prefix}-${Date.now()}-${rand}`;
}
