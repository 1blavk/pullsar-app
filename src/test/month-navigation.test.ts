import { describe, expect, it } from "vitest";
import { isFutureMonth, moveMonth, swipeMonthOffset } from "@/lib/month-navigation";

const now = new Date(2026, 11, 7);

describe("month navigation", () => {
  it("moves right to the previous month and left to the next month", () => {
    expect(moveMonth({ y: 2026, m: 10 }, swipeMonthOffset(100, 5) as -1, now)).toEqual({ y: 2026, m: 9 });
    expect(moveMonth({ y: 2026, m: 10 }, swipeMonthOffset(-100, 5) as 1, now)).toEqual({ y: 2026, m: 11 });
  });
  it("never advances beyond the current month", () => {
    expect(moveMonth({ y: 2026, m: 11 }, 1, now)).toEqual({ y: 2026, m: 11 });
    expect(isFutureMonth({ y: 2027, m: 0 }, now)).toBe(true);
    expect(isFutureMonth({ y: 2026, m: 11 }, now)).toBe(false);
  });
  it("rejects unstarted months in the current year", () => {
    expect(isFutureMonth({ y: 2026, m: 11 }, new Date(2026, 10, 30))).toBe(true);
  });
  it("crosses year boundaries backwards and forwards", () => {
    expect(moveMonth({ y: 2026, m: 0 }, -1, now)).toEqual({ y: 2025, m: 11 });
    expect(moveMonth({ y: 2025, m: 11 }, 1, now)).toEqual({ y: 2026, m: 0 });
  });
  it("ignores vertical scrolling and short movements", () => {
    expect(swipeMonthOffset(20, 0)).toBe(0);
    expect(swipeMonthOffset(80, 100)).toBe(0);
    expect(swipeMonthOffset(-100, 0)).toBe(1);
    expect(swipeMonthOffset(100, 0)).toBe(-1);
  });
});