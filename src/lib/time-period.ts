import { useEffect, useState } from "react";
import { addDays, addYears, format, startOfWeek } from "date-fns";
import { MONTHS } from "@/lib/store";
import { moveMonth } from "@/lib/month-navigation";
import type { Tx } from "@/lib/store";

export const PERIODS = { daily: "Kunlik", weekly: "Haftalik", monthly: "Oylik", yearly: "Yillik" } as const;
export type TimePeriod = keyof typeof PERIODS;
const KEY = "pulsar-time-period";
const DATE_KEY = "pulsar-period-date";

export function isTimePeriod(value: string | null): value is TimePeriod {
  return value !== null && Object.hasOwn(PERIODS, value);
}

// This is a device display preference, not transaction storage.
export function useTimePeriod() {
  const [period, setPeriod] = useState<TimePeriod>("monthly");
  const [date, updateDate] = useState(() => new Date());
  useEffect(() => {
    const read = () => {
      try {
        const saved = localStorage.getItem(KEY);
        const nextPeriod = isTimePeriod(saved) ? saved : "monthly";
        setPeriod(nextPeriod);
        const rawDate = localStorage.getItem(DATE_KEY);
        const savedDate = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? new Date(`${rawDate}T00:00:00`) : new Date();
        updateDate(Number.isFinite(savedDate.getTime()) && !isFuturePeriod(savedDate, nextPeriod) ? savedDate : new Date());
      } catch { setPeriod("monthly"); updateDate(new Date()); }
    };
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pulsar-period-change", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pulsar-period-change", read);
    };
  }, []);
  const changePeriod = (next: TimePeriod) => {
    setPeriod(next);
    try { localStorage.setItem(KEY, next); } catch { /* Current-session selection still works. */ }
    window.dispatchEvent(new Event("pulsar-period-change"));
  };
  const setDate = (value: Date | ((current: Date) => Date)) => {
    const next = typeof value === "function" ? value(date) : value;
    if (!Number.isFinite(next.getTime()) || isFuturePeriod(next, period)) return;
    updateDate(next);
    try { localStorage.setItem(DATE_KEY, dateKey(next)); } catch { /* Current-session selection still works. */ }
    window.dispatchEvent(new Event("pulsar-period-change"));
  };
  return { period, changePeriod, date, setDate };
}

export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");

export function periodBounds(date: Date, period: TimePeriod) {
  let start: Date;
  let end: Date;
  switch (period) {
    case "daily": start = new Date(date.getFullYear(), date.getMonth(), date.getDate()); end = addDays(start, 1); break;
    case "weekly": start = startOfWeek(date, { weekStartsOn: 1 }); end = addDays(start, 7); break;
    case "monthly": start = new Date(date.getFullYear(), date.getMonth(), 1); end = new Date(date.getFullYear(), date.getMonth() + 1, 1); break;
    case "yearly": start = new Date(date.getFullYear(), 0, 1); end = new Date(date.getFullYear() + 1, 0, 1); break;
  }
  return { start: dateKey(start), end: dateKey(end) };
}

export function transactionsForPeriod(txs: Tx[], date: Date, period: TimePeriod) {
  const { start, end } = periodBounds(date, period);
  return txs.filter((tx) => tx.date >= start && tx.date < end);
}

export function isFuturePeriod(date: Date, period: TimePeriod, now = new Date()) {
  return periodBounds(date, period).start > periodBounds(now, period).start;
}

export function movePeriod(date: Date, period: TimePeriod, offset: -1 | 1, now = new Date()) {
  if (period === "monthly") {
    const month = moveMonth({ y: date.getFullYear(), m: date.getMonth() }, offset, now);
    return new Date(month.y, month.m, 1);
  }
  const next = period === "yearly" ? addYears(date, offset) : addDays(date, offset * (period === "weekly" ? 7 : 1));
  return isFuturePeriod(next, period, now) ? date : next;
}

export function periodLabel(date: Date, period: TimePeriod) {
  const day = (value: Date) => `${value.getDate()} ${MONTHS[value.getMonth()]}, ${value.getFullYear()}`;
  if (period === "monthly") return `${date.getFullYear()}, ${MONTHS[date.getMonth()]}`;
  if (period === "yearly") return String(date.getFullYear());
  if (period === "daily") return day(date);
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = addDays(start, 6);
  return start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()
    ? `${start.getDate()}–${day(end)}` : `${day(start)} – ${day(end)}`;
}