export type YearMonth = { y: number; m: number };

export function isFutureMonth(month: YearMonth, now = new Date()): boolean {
  return month.y * 12 + month.m > now.getFullYear() * 12 + now.getMonth();
}

export function moveMonth(month: YearMonth, offset: -1 | 1, now = new Date()): YearMonth {
  const index = month.y * 12 + month.m + offset;
  const next = { y: Math.floor(index / 12), m: ((index % 12) + 12) % 12 };
  return isFutureMonth(next, now) ? month : next;
}

export function swipeMonthOffset(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy) * 1.25) return 0;
  return dx < 0 ? 1 : -1;
}