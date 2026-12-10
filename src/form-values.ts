export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export function readTextList(data: FormData, name: string): string[] {
  const values: string[] = [];
  for (const value of data.getAll(name)) {
    if (typeof value === 'string') {
      values.push(value);
    }
  }
  return values;
}

export function parseOptionalNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}
