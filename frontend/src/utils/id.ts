/**
 * Generates a mock ID with the specified prefix and timestamp.
 */
export function createMockId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}
