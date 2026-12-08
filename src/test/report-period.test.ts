import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { dateKey, transactionsForPeriod, useTimePeriod } from "@/lib/time-period";
import { byCategory, groupByDay } from "@/lib/tx-ui";
import { totals, type Tx } from "@/lib/store";

const selected = new Date(2025, 11, 8);
const txs: Tx[] = [
  { id: "1", date: "2025-12-08", type: "expense", category: "Transport", amount: 100 },
  { id: "2", date: "2025-12-07", type: "expense", category: "Xaridlar", amount: 200 },
  { id: "3", date: "2025-12-09", type: "saving", category: "Jamg'arma", amount: 300 },
  { id: "4", date: "2025-11-30", type: "income", category: "Oylik-maosh", amount: 400 },
  { id: "5", date: "2024-12-08", type: "expense", category: "Transport", amount: 500 },
];

describe("reports use the overview's selected period", () => {
  beforeEach(() => localStorage.clear());
  it.each([
    ["daily", ["1"], 100, 0],
    ["weekly", ["1", "3"], 100, 300],
    ["monthly", ["1", "2", "3"], 300, 300],
    ["yearly", ["1", "2", "3", "4"], 300, 300],
  ] as const)("filters chart, totals and daily groups for %s", (period, ids, expense, saving) => {
    const filtered = transactionsForPeriod(txs, selected, period);
    expect(filtered.map((tx) => tx.id)).toEqual(ids);
    expect(totals(filtered).saving).toBe(saving);
    expect(byCategory(filtered).reduce((sum, cat) => sum + cat.value, 0)).toBe(expense);
    expect(groupByDay(filtered).flatMap(([, rows]) => rows).map((tx) => tx.id).sort()).toEqual([...ids].sort());
  });
  it("keeps the chosen date and period across home and reports navigation", async () => {
    const home = renderHook(() => useTimePeriod());
    act(() => home.result.current.changePeriod("daily"));
    act(() => home.result.current.setDate(selected));
    home.unmount();
    const reports = renderHook(() => useTimePeriod());
    await waitFor(() => {
      expect(reports.result.current.period).toBe("daily");
      expect(dateKey(reports.result.current.date)).toBe("2025-12-08");
    });
    expect(transactionsForPeriod(txs, reports.result.current.date, reports.result.current.period).map((tx) => tx.id)).toEqual(["1"]);
  });
});