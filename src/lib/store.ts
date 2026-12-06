import { useEffect, useState, useCallback } from "react";

export type TxType = "income" | "expense" | "saving" | "debt";
export type Tx = { id: string; type: TxType; category: string; amount: number; date: string };

export const CATEGORIES: Record<TxType, string[]> = {
  income: ["Oylik-maosh", "Bonus", "Sovg'a", "Boshqa"],
  expense: ["Oziq-ovqat", "Transport", "Uy-joy", "Kommunal", "Ko'ngilochar", "Xaridlar", "Sayohat", "Boshqa"],
  saving: ["Jamg'arma"],
  debt: ["Qarzdorlik"],
};

const KEY = "pulsar-tx";
const today = new Date();
const d = (offset: number) => {
  const x = new Date(today);
  x.setDate(x.getDate() - offset);
  return x.toISOString().slice(0, 10);
};
const SEED: Tx[] = [
  { id: "1", type: "expense", category: "Transport", amount: 56000, date: d(0) },
  { id: "2", type: "income", category: "Oylik-maosh", amount: 5000000, date: d(0) },
  { id: "3", type: "debt", category: "Qarzdorlik", amount: 150000, date: d(0) },
  { id: "4", type: "expense", category: "Xaridlar", amount: 56000, date: d(0) },
  { id: "5", type: "expense", category: "Transport", amount: 56000, date: d(1) },
  { id: "6", type: "income", category: "Oylik-maosh", amount: 5000000, date: d(1) },
  { id: "7", type: "saving", category: "Jamg'arma", amount: 200000, date: d(1) },
  { id: "8", type: "expense", category: "Oziq-ovqat", amount: 100000, date: d(1) },
  { id: "9", type: "expense", category: "Sayohat", amount: 332000, date: d(5) },
];

export function useTransactions() {
  const [txs, setTxs] = useState<Tx[]>(SEED);
  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try { setTxs(JSON.parse(raw) as Tx[]); } catch { /* ignore */ }
    }
  }, []);
  const add = useCallback((t: Omit<Tx, "id">) => {
    setTxs((prev) => {
      const next = [{ ...t, id: String(Date.now()) }, ...prev];
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return { txs, add };
}

export const fmt = (n: number) => `${Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ")} uzs`;

export function totals(txs: Tx[]) {
  const t = { income: 0, expense: 0, saving: 0, debt: 0 };
  for (const x of txs) t[x.type] += x.amount;
  return t;
}

export const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
