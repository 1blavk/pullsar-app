import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Settings, Eye, EyeOff, ScanLine, ArrowDown, ArrowUp, ArrowUpDown, Calendar, PieChart, TrendingUp, Package } from "lucide-react";
import { useTransactions, totals, fmt, type TxType } from "@/lib/store";
import { CAT_ICON } from "@/lib/tx-ui";
import { AddSheet } from "@/components/AddSheet";
import { PeriodPicker } from "@/components/PeriodPicker";
import { swipeMonthOffset } from "@/lib/month-navigation";
import { isFuturePeriod, movePeriod, periodBounds, periodLabel, useTimePeriod } from "@/lib/time-period";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Pulsar — Pul hisobchisi" }, { name: "description", content: "Pulsar: kirim va chiqimlaringizni kuzating." }, { property: "og:title", content: "Pulsar — Pul hisobchisi" }, { property: "og:description", content: "Pulsar: kirim va chiqimlaringizni kuzating." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Home,
});

function Home() {
  const { txs, add } = useTransactions();
  const [hidden, setHidden] = useState(false);
  const [sheet, setSheet] = useState<TxType | null>(null);
  const { period } = useTimePeriod();
  const [date, setDate] = useState(() => new Date());
  const [picker, setPicker] = useState(false);
  const swipeStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const didSwipe = useRef(false);
  const { start, end } = periodBounds(date, period);
  const all = totals(txs);
  const balance = all.income - all.expense - all.saving;
  const monthTxs = useMemo(() => txs.filter((x) => x.date >= start && x.date < end), [txs, start, end]);
  const t = totals(monthTxs);
  const cats = useMemo(() => {
    const m = new Map<string, number>();
    monthTxs.filter((x) => x.type === "expense").forEach((x) => m.set(x.category, (m.get(x.category) ?? 0) + x.amount));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [monthTxs]);
  const max = cats[0]?.[1] ?? 1;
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
        <Button onClick={() => setPicker(true)} className="mx-3 h-auto min-h-9 max-w-full whitespace-normal rounded-full px-5 py-2 text-sm font-medium shadow-md">
          <Calendar className="h-4 w-4 shrink-0" /> {periodLabel(date, period)}
        </Button>
      </div>

      <section className="mx-3 mt-5 touch-pan-y rounded-3xl bg-card p-5"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          didSwipe.current = false;
          if (e.target instanceof Element && e.target.closest("a, button")) return;
          swipeStart.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start || start.id !== e.pointerId) return;
          const offset = swipeMonthOffset(e.clientX - start.x, e.clientY - start.y);
          if (offset === 0) return;
          didSwipe.current = true;
          setDate((current) => movePeriod(current, period, offset));
        }}
        onPointerCancel={() => { swipeStart.current = null; }}
        onClickCapture={(e) => {
          if (!didSwipe.current) return;
          e.preventDefault();
          e.stopPropagation();
          didSwipe.current = false;
        }}>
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

      <h3 className="mb-2 mt-5 px-5 text-sm text-muted-foreground">Harajatlar bo'yicha</h3>
      <div className="mx-3 divide-y rounded-2xl bg-card px-4">
        {cats.map(([c, v]) => {
          const ic = CAT_ICON[c] ?? { I: Package, bg: "bg-muted-foreground" }; const pct = (v / max) * 100;
          return (
            <div key={c} className="flex items-center gap-3 py-3">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${ic.bg} text-primary-foreground`}><ic.I className="h-5 w-5" /></span>
              <span className="flex-1 text-sm font-medium">{c}</span>
              <span className="text-sm font-semibold">{hidden ? "•••" : fmt(v)}</span>
              <span className="h-7 w-7 rounded-full" style={{ background: `conic-gradient(var(--expense) ${pct}%, var(--muted) 0)` }} />
            </div>
          );
        })}
      </div>

      {cats.length === 0 && <p className="mt-8 text-center text-sm text-muted-foreground">Bu davrda harajatlar yo'q</p>}
      {picker && <PeriodPicker value={date} period={period} onClose={() => setPicker(false)} onChange={(value) => { if (!isFuturePeriod(value, period)) setDate(value); }} />}
      {sheet && <AddSheet initial={sheet} onClose={() => setSheet(null)} onSave={add} />}
    </div>
  );
}
