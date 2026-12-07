import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { LineChart, Line, XAxis, ResponsiveContainer, CartesianGrid } from "recharts";
import { ShieldAlert, Sparkles, TrendingUp } from "lucide-react";
import { useTransactions, fmt, MONTHS } from "@/lib/store";
import { dayLabel, groupByDay, TYPE_STYLE } from "@/lib/tx-ui";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Hisobotlar — Pulsar" }, { name: "description", content: "Daromad va harajatlar hisoboti." }] }),
  component: Reports,
});

const MANDATORY = ["Uy-joy", "Kommunal", "Transport", "Oziq-ovqat"];

function Reports() {
  const { txs } = useTransactions();
  const now = new Date();
  const data = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = d.toISOString().slice(0, 7);
    const m = txs.filter((t) => t.date.startsWith(key));
    return { name: MONTHS[d.getMonth()] ?? "", kirim: m.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0), chiqim: m.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0) };
  });
  const exp = txs.filter((t) => t.type === "expense");
  const mandatory = exp.filter((t) => MANDATORY.includes(t.category)).reduce((a, t) => a + t.amount, 0);
  const wants = exp.reduce((a, t) => a + t.amount, 0) - mandatory;
  const growth = txs.filter((t) => t.type === "saving").reduce((a, t) => a + t.amount, 0);
  const groups = useMemo(() => groupByDay(txs), [txs]);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-10">
      <PageHeader title="Hisobotlar" />
      <section className="mx-3 mt-4 rounded-3xl bg-card p-4">
        <h2 className="font-semibold">Oxirgi 6 oylik o'sish surati</h2>
        <p className="text-sm text-muted-foreground">Jami daromad va harajatlar bo'yicha</p>
        <div className="mt-3 h-48 rounded-2xl border p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Line type="linear" dataKey="chiqim" stroke="var(--expense)" strokeWidth={2} dot={false} />
              <Line type="linear" dataKey="kirim" stroke="var(--income)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
      <h3 className="mb-2 mt-5 px-5 text-sm text-muted-foreground">Moliyaviy taqsimot</h3>
      <div className="mx-3 divide-y rounded-2xl bg-card px-4">
        {([["Majburiy harajatlar", mandatory, ShieldAlert, "bg-expense"], ["Hohish va istak", wants, Sparkles, "bg-debt"], ["Moliyaviy o'sish", growth, TrendingUp, "bg-income"]] as const).map(([l, v, I, bg]) => (
          <div key={l} className="flex items-center gap-3 py-3">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg} text-primary-foreground`}><I className="h-5 w-5" /></span>
            <span className="flex-1 text-sm font-medium">{l}</span><span className="text-sm font-semibold">{fmt(v)}</span>
          </div>
        ))}
      </div>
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
                  <span className="text-sm font-medium">{`${s.sign}${fmt(x.amount)}`}</span>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {groups.length === 0 && <p className="mt-8 text-center text-sm text-muted-foreground">O'tkazmalar yo'q</p>}
    </div>
  );
}
