import {
  ArrowDown, ArrowUp, ArrowUpDown,
  Car, Home, Lightbulb, Package, PartyPopper, Plane, ShoppingBag, Utensils,
} from "lucide-react";
import { MONTHS, type Tx, type TxType } from "@/lib/store";

export const TYPE_STYLE: Record<TxType, { bg: string; icon: typeof ArrowUp; text: string; sign: string }> = {
  income: { bg: "bg-income", icon: ArrowDown, text: "text-income", sign: "+" },
  expense: { bg: "bg-expense", icon: ArrowUp, text: "text-expense", sign: "-" },
  saving: { bg: "bg-saving", icon: ArrowUpDown, text: "text-saving", sign: "+" },
  debt: { bg: "bg-debt", icon: ArrowUp, text: "text-debt", sign: "-" },
};

export const CAT_ICON: Record<string, { I: typeof Car; bg: string }> = {
  "Oziq-ovqat": { I: Utensils, bg: "bg-income" }, Transport: { I: Car, bg: "bg-link" }, "Uy-joy": { I: Home, bg: "bg-saving" },
  Kommunal: { I: Lightbulb, bg: "bg-debt" }, "Ko'ngilochar": { I: PartyPopper, bg: "bg-expense" }, Sayohat: { I: Plane, bg: "bg-link" },
  Xaridlar: { I: ShoppingBag, bg: "bg-debt" }, Boshqa: { I: Package, bg: "bg-muted-foreground" },
};

export function dayLabel(date: string) {
  const t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
  if (date === t.toISOString().slice(0, 10)) return "Bugungi o'tkazmalar";
  if (date === y.toISOString().slice(0, 10)) return "Kecha";
  const d = new Date(date);
  return `${d.getDate()}-${MONTHS[d.getMonth()] ?? ""}`;
}

export function groupByDay(txs: Tx[]) {
  const m = new Map<string, Tx[]>();
  [...txs].sort((a, b) => b.date.localeCompare(a.date)).forEach((x) => m.set(x.date, [...(m.get(x.date) ?? []), x]));
  return [...m.entries()];
}

export const CAT_COLOR: Record<string, string> = {
  "Oziq-ovqat": "var(--income)", Transport: "var(--link)", "Uy-joy": "var(--saving)",
  Kommunal: "var(--debt)", "Ko'ngilochar": "var(--expense)", Sayohat: "var(--chart-2)",
  Xaridlar: "var(--chart-1)", Boshqa: "var(--muted-foreground)",
};

export const catColor = (c: string) => CAT_COLOR[c] ?? "var(--muted-foreground)";

/** Expenses only, summed per category, biggest first. */
export function byCategory(txs: Tx[]) {
  const m = new Map<string, number>();
  for (const t of txs) if (t.type === "expense") m.set(t.category, (m.get(t.category) ?? 0) + t.amount);
  return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}
