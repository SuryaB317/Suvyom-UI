export function isEqual<T>(first: T, second: T): boolean {
  return Object.is(first, second);
}
