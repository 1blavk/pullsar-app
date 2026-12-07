import { describe, expect, it } from "vitest";

import { byCategory } from "@/lib/tx-ui";
import type { Tx, TxType } from "@/lib/store";

const tx = (type: TxType, category: string, amount: number): Tx => ({
  id: `${category}-${amount}`,
  type,
  category,
  amount,
  date: "2026-04-01",
});

describe("byCategory", () => {
  it("sums repeated expenses of one category and ranks biggest first", () => {
    const out = byCategory([
      tx("expense", "Transport", 56000),
      tx("expense", "Transport", 20000),
      tx("expense", "Oziq-ovqat", 100000),
    ]);

    expect(out).toEqual([
      { name: "Oziq-ovqat", value: 100000 },
      { name: "Transport", value: 76000 },
    ]);
  });

  it("leaves out income, saving and debt rows", () => {
    const out = byCategory([
      tx("income", "Oylik-maosh", 5000000),
      tx("saving", "Jamg'arma", 200000),
      tx("debt", "Qarzdorlik", 150000),
      tx("expense", "Xaridlar", 56000),
    ]);

    expect(out).toEqual([{ name: "Xaridlar", value: 56000 }]);
  });
});
