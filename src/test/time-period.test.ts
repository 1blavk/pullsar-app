import { describe, expect, it } from "vitest";
import { dateKey, isFuturePeriod, isTimePeriod, movePeriod, periodBounds } from "@/lib/time-period";

const now = new Date(2026, 11, 8);
describe("reporting periods", () => {
  it("daily includes exactly the selected calendar day", () => {
    expect(periodBounds(now, "daily")).toEqual({ start: "2026-12-08", end: "2026-12-09" });
  });
  it("weekly spans Monday through Sunday", () => {
    expect(periodBounds(now, "weekly")).toEqual({ start: "2026-12-07", end: "2026-12-14" });
    expect(periodBounds(new Date(2027, 0, 1), "weekly")).toEqual({ start: "2026-12-28", end: "2027-01-04" });
  });
  it("monthly covers the selected month", () => {
    expect(periodBounds(now, "monthly")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
  });
  it("yearly covers the selected calendar year", () => {
    expect(periodBounds(now, "yearly")).toEqual({ start: "2026-01-01", end: "2027-01-01" });
  });
  it.each(["daily", "weekly", "monthly", "yearly"] as const)("blocks unstarted %s periods", (period) => {
    expect(periodBounds(movePeriod(now, period, 1, now), period)).toEqual(periodBounds(now, period));
    expect(isFuturePeriod(movePeriod(now, period, -1, now), period, now)).toBe(false);
  });
  it("moves back one day, week, month or year", () => {
    expect(dateKey(movePeriod(now, "daily", -1, now))).toBe("2026-12-07");
    expect(dateKey(movePeriod(now, "weekly", -1, now))).toBe("2026-12-01");
    expect(dateKey(movePeriod(now, "monthly", -1, now))).toBe("2026-11-01");
    expect(dateKey(movePeriod(now, "yearly", -1, now))).toBe("2025-12-08");
  });
  it("accepts only the four supported preferences", () => {
    for (const value of ["daily", "weekly", "monthly", "yearly"]) expect(isTimePeriod(value)).toBe(true);
    expect(isTimePeriod("invalid")).toBe(false);
    expect(isTimePeriod(null)).toBe(false);
  });
});