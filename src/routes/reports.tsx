import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { ShieldAlert, Sparkles, TrendingUp } from "lucide-react";
import { useTransactions, fmt } from "@/lib/store";
import { byCategory, catColor, dayLabel, groupByDay, TYPE_STYLE } from "@/lib/tx-ui";
import { PageHeader } from "@/components/PageHeader";
import { PERIODS, periodLabel, transactionsForPeriod, useTimePeriod } from "@/lib/time-period";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Hisobotlar — Pulsar" }, { name: "description", content: "Harajatlar kategoriya bo'yicha taqsimoti." }, { property: "og:title", content: "Hisobotlar — Pulsar" }, { property: "og:description", content: "Harajatlar kategoriya bo'yicha taqsimoti." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Reports,
});

const MANDATORY = ["Uy-joy", "Kommunal", "Transport", "Oziq-ovqat"];

function Reports() {
  const { txs } = useTransactions();
  const { period, date } = useTimePeriod();
  const periodTxs = useMemo(() => transactionsForPeriod(txs, date, period), [txs, date, period]);
  const exp = periodTxs.filter((t) => t.type === "expense");
  const mandatory = exp.filter((t) => MANDATORY.includes(t.category)).reduce((a, t) => a + t.amount, 0);
  const wants = exp.reduce((a, t) => a + t.amount, 0) - mandatory;
  const growth = periodTxs.filter((t) => t.type === "saving").reduce((a, t) => a + t.amount, 0);
  const groups = useMemo(() => groupByDay(periodTxs), [periodTxs]);
  const cats = useMemo(() => byCategory(periodTxs), [periodTxs]);
  const catTotal = cats.reduce((a, c) => a + c.value, 0);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-10">
      <PageHeader title="Hisobotlar" />
      <p className="mx-5 mt-4 text-center text-sm text-muted-foreground">{PERIODS[period]} · {periodLabel(date, period)}</p>
      <section className="mx-3 mt-4 rounded-3xl bg-card p-4">
        <h2 className="font-semibold">Kategoriyalar bo'yicha</h2>
        <p className="text-sm text-muted-foreground">Harajatlar taqsimoti</p>
        {cats.length === 0 ? (
          <p className="mt-8 text-center text-sm text-muted-foreground">Harajatlar yo'q</p>
        ) : (
          <>
            <div className="relative mt-3 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cats}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="70%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {cats.map((c) => <Cell key={c.name} fill={catColor(c.name)} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm text-muted-foreground">Jami harajat</span>
                <span className="text-lg font-semibold">{fmt(catTotal)}</span>
              </div>
            </div>
            <div className="mt-2 divide-y">
              {cats.map((c) => (
                <div key={c.name} className="flex items-center gap-3 py-2">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: catColor(c.name) }} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</span>
                  <span className="text-sm text-muted-foreground">{Math.round((c.value / catTotal) * 100)}%</span>
                  <span className="text-sm font-semibold">{fmt(c.value)}</span>
                </div>
              ))}
            </div>
          </>
        )}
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
