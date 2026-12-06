import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Settings, Eye, EyeOff, ScanLine, ArrowDown, ArrowUp, ArrowUpDown, Calendar, PieChart, TrendingUp } from "lucide-react";
import { useTransactions, totals, fmt, MONTHS, type Tx, type TxType } from "@/lib/store";
import { AddSheet } from "@/components/AddSheet";
import { MonthPicker } from "@/components/MonthPicker";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Pulsar — Pul hisobchisi" }, { name: "description", content: "Pulsar: kirim va chiqimlaringizni kuzating." }] }),
  component: Home,
});

const TYPE_STYLE: Record<TxType, { bg: string; icon: typeof ArrowUp; text: string; sign: string }> = {
  income: { bg: "bg-income", icon: ArrowDown, text: "text-income", sign: "+" },
  expense: { bg: "bg-expense", icon: ArrowUp, text: "text-expense", sign: "-" },
  saving: { bg: "bg-saving", icon: ArrowUpDown, text: "text-saving", sign: "+" },
  debt: { bg: "bg-debt", icon: ArrowUp, text: "text-debt", sign: "-" },
};

function dayLabel(date: string) {
  const t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
  if (date === t.toISOString().slice(0, 10)) return "Bugungi o'tkazmalar";
  if (date === y.toISOString().slice(0, 10)) return "Kecha";
  const d = new Date(date);
  return `${d.getDate()}-${MONTHS[d.getMonth()] ?? ""}`;
}

function Home() {
  const { txs, add } = useTransactions();
  const [hidden, setHidden] = useState(false);
  const [sheet, setSheet] = useState<TxType | null>(null);
  const now = new Date();
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [picker, setPicker] = useState(false);
  const monthKey = `${month.y}-${String(month.m + 1).padStart(2, "0")}`;
  const all = totals(txs);
  const balance = all.income - all.expense - all.saving;
  const monthTxs = useMemo(() => txs.filter((x) => x.date.startsWith(monthKey)), [txs, monthKey]);
  const t = totals(monthTxs);
  const groups = useMemo(() => {
    const m = new Map<string, Tx[]>();
    [...monthTxs].sort((a, b) => b.date.localeCompare(a.date)).forEach((x) => m.set(x.date, [...(m.get(x.date) ?? []), x]));
    return [...m.entries()];
  }, [monthTxs]);
  const sum = t.income + t.expense + t.saving + t.debt || 1;
  const segs = [
    { v: t.income, c: "var(--income)" }, { v: t.expense, c: "var(--expense)" },
    { v: t.saving, c: "var(--saving)" }, { v: t.debt, c: "var(--debt)" },
  ];
  const C = 2 * Math.PI * 70; let off = 0;

  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-10">
      <header className="bg-card px-5 pb-6 pt-5">
        <div className="flex items-center justify-between">
          <Link to="/settings" aria-label="Sozlamalar"><Settings className="h-6 w-6" /></Link>
          <span className="font-semibold text-muted-foreground">Balans</span>
          <div className="flex gap-4">
            <button onClick={() => setHidden(!hidden)} aria-label="Ko'rsatish">{hidden ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}</button>
            <ScanLine className="h-6 w-6" />
          </div>
        </div>
        <p className="mt-3 text-center text-3xl font-semibold tracking-tight">{hidden ? "••••••• uzs" : fmt(balance)}</p>
        <div className="mt-8 grid grid-cols-3 gap-3">
          {([["income", "Kirim", ArrowDown, "bg-income"], ["expense", "Chiqim", ArrowUp, "bg-expense"], ["saving", "O'tkazma", ArrowUpDown, "bg-saving"]] as const).map(([k, l, I, bg]) => (
            <button key={k} onClick={() => setSheet(k)} className="flex flex-col items-center gap-2">
              <span className="flex h-12 w-full max-w-24 items-center justify-center rounded-xl bg-muted">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${bg} text-primary-foreground`}><I className="h-4 w-4" /></span>
              </span>
              <span className="text-sm text-muted-foreground">{l}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="-mt-4 flex justify-center">
        <button onClick={() => setPicker(true)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-md">
          <Calendar className="h-4 w-4" /> {month.y}, {MONTHS[month.m]}
        </button>
      </div>

      <section className="mx-3 mt-5 rounded-3xl bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Umumiy ko'rinish</h2>
          <Link to="/reports" className="flex items-center gap-1 text-sm font-semibold text-link"><PieChart className="h-4 w-4" /> Hisobotlar</Link>
        </div>
        <div className="relative mx-auto my-5 h-44 w-44">
          <svg viewBox="0 0 160 160" className="-rotate-90">
            {segs.map((s, i) => {
              const len = (s.v / sum) * C; const gap = len > 8 ? 6 : 0;
              const el = <circle key={i} cx="80" cy="80" r="70" fill="none" stroke={s.c} strokeWidth="9" strokeLinecap="round"
                strokeDasharray={`${Math.max(len - gap, 0)} ${C}`} strokeDashoffset={-off} />;
              off += len; return el;
            })}
          </svg>
          <TrendingUp className="absolute inset-0 m-auto h-7 w-7 text-income" />
        </div>
        {([["Kirim", t.income, "text-income"], ["Chiqim", t.expense, "text-expense"], ["Jamg'arma", t.saving, "text-saving"], ["Qarzdorlik", t.debt, "text-debt"]] as const).map(([l, v, c]) => (
          <div key={l} className="flex items-end gap-2 py-2 text-sm">
            <span>{l}</span><span className="mb-1 flex-1 border-b border-dashed" />
            <span className={`font-semibold ${c}`}>{hidden ? "•••" : fmt(v)}</span>
          </div>
        ))}
      </section>

      {groups.map(([date, list]) => (
        <section key={date} className="mt-5">
          <h3 className="mb-2 px-5 text-sm text-muted-foreground">{dayLabel(date)}</h3>
          <div className="mx-3 divide-y rounded-2xl bg-card px-4">
            {list.map((x) => {
              const s = TYPE_STYLE[x.type]; const I = s.icon;
              return (
                <div key={x.id} className="flex items-center gap-3 py-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${s.bg} text-primary-foreground`}><I className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1 truncate text-sm">{x.category}</span>
                  <span className="text-sm font-medium">{hidden ? "•••" : `${s.sign}${fmt(x.amount)}`}</span>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {groups.length === 0 && <p className="mt-8 text-center text-sm text-muted-foreground">Bu oyda o'tkazmalar yo'q</p>}
      {picker && <MonthPicker value={month} onClose={() => setPicker(false)} onChange={setMonth} />}
      {sheet && <AddSheet initial={sheet} onClose={() => setSheet(null)} onSave={add} />}
    </div>
  );
}
