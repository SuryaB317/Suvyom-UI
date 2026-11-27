export type ClassValue = string | null | undefined | false;

export function classNames(...classes: ClassValue[]): string {
  return classes
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
    .join(' ');
}
