export function civilDay(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day ? Math.floor(date.getTime() / 86400000) : null;
}

export function dayString(day: number): string {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

export function localCivilDay(now = new Date()): number {
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return civilDay(`${year}-${month}-${day}`)!;
}

export function dateErrors(start: string, end: string): { start?: string; end?: string } {
  const startDay = start ? civilDay(start) : null;
  const endDay = end ? civilDay(end) : null;
  return {
    ...(start && startDay === null ? { start: 'Informe uma data válida em AAAA-MM-DD.' } : {}),
    ...(end && endDay === null ? { end: 'Informe uma data válida em AAAA-MM-DD.' } : {}),
    ...(startDay !== null && endDay !== null && endDay < startDay
      ? { end: 'O fim não pode ser anterior ao início.' } : {}),
  };
}
