import { createFileRoute } from "@tanstack/react-router";
import { LineChart, Line, XAxis, ResponsiveContainer, CartesianGrid } from "recharts";
import { ShieldAlert, Sparkles, TrendingUp, Utensils, Car, Home, Lightbulb, PartyPopper, Package, Plane, ShoppingBag } from "lucide-react";
import { useTransactions, fmt, MONTHS } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Hisobotlar — Pulsar" }, { name: "description", content: "Daromad va harajatlar hisoboti." }] }),
  component: Reports,
});

const CAT_ICON: Record<string, { I: typeof Car; bg: string }> = {
  "Oziq-ovqat": { I: Utensils, bg: "bg-income" }, Transport: { I: Car, bg: "bg-link" }, "Uy-joy": { I: Home, bg: "bg-saving" },
  Kommunal: { I: Lightbulb, bg: "bg-debt" }, "Ko'ngilochar": { I: PartyPopper, bg: "bg-expense" }, Sayohat: { I: Plane, bg: "bg-link" },
  Xaridlar: { I: ShoppingBag, bg: "bg-debt" }, Boshqa: { I: Package, bg: "bg-muted-foreground" },
};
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
  const byCat = new Map<string, number>();
  exp.forEach((t) => byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount));
  const cats = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  const max = cats[0]?.[1] ?? 1;
  const mandatory = exp.filter((t) => MANDATORY.includes(t.category)).reduce((a, t) => a + t.amount, 0);
  const wants = exp.reduce((a, t) => a + t.amount, 0) - mandatory;
  const growth = txs.filter((t) => t.type === "saving").reduce((a, t) => a + t.amount, 0);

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
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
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
      <h3 className="mb-2 mt-5 px-5 text-sm text-muted-foreground">Harajatlar bo'yicha</h3>
      <div className="mx-3 divide-y rounded-2xl bg-card px-4">
        {cats.map(([c, v]) => {
          const ic = CAT_ICON[c] ?? { I: Package, bg: "bg-muted-foreground" }; const pct = (v / max) * 100;
          return (
            <div key={c} className="flex items-center gap-3 py-3">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${ic.bg} text-primary-foreground`}><ic.I className="h-5 w-5" /></span>
              <span className="flex-1 text-sm font-medium">{c}</span><span className="text-sm font-semibold">{fmt(v)}</span>
              <span className="h-7 w-7 rounded-full" style={{ background: `conic-gradient(var(--expense) ${pct}%, var(--muted) 0)` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
