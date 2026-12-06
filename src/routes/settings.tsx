import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, User, FileText, PiggyBank, Globe, DollarSign, Vibrate, Lock, CloudDownload, Archive, MessageCircle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Sozlamalar — Pulsar" }, { name: "description", content: "Pulsar sozlamalari." }] }),
  component: SettingsPage,
});

function Row({ I, title, sub, right }: { I: typeof Lock; title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><I className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{title}</p>{sub && <p className="text-sm text-muted-foreground">{sub}</p>}</div>
      {right ?? <ChevronRight className="h-5 w-5 text-muted-foreground" />}
    </div>
  );
}

function SettingsPage() {
  const [sound, setSound] = useState(true);
  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-10">
      <PageHeader title="Sozlamalar" right={<button aria-label="Chiqish" className="flex h-9 w-9 items-center justify-center rounded-xl bg-expense text-primary-foreground"><LogOut className="h-4 w-4" /></button>} />
      <section className="mx-3 mt-4 flex flex-col items-center rounded-3xl bg-card py-6">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-muted"><User className="h-12 w-12 text-primary" /></span>
        <p className="mt-3 text-lg font-semibold">Full name</p>
        <p className="text-sm text-muted-foreground">+998 99 876 54 32</p>
        <span className="mt-3 rounded-full bg-primary px-5 py-1.5 text-xs font-semibold text-primary-foreground">Oylik Premium</span>
      </section>
      <h3 className="mb-2 mt-5 px-5 text-sm text-muted-foreground">Hisob boshqaruvi</h3>
      <div className="mx-3 divide-y rounded-2xl bg-card px-4">
        <Row I={FileText} title="Obuna bo'yicha" sub="Premium faol" />
        <Row I={PiggyBank} title="Jamg'arma limiti" sub="10 000 000 uzs" />
      </div>
      <h3 className="mb-2 mt-5 px-5 text-sm text-muted-foreground">Dasturni sozlash</h3>
      <div className="mx-3 divide-y rounded-2xl bg-card px-4">
        <Row I={Globe} title="Dastur tili" sub="O'zbek" />
        <Row I={DollarSign} title="Valyuta" sub="O'zbek so'm (uzs)" />
        <Row I={Vibrate} title="Ovoz va tebranish" sub={sound ? "Yoniq" : "O'chiq"} right={
          <button role="switch" aria-checked={sound} onClick={() => setSound(!sound)} className={`flex h-6 w-10 items-center rounded-full p-0.5 ${sound ? "justify-end bg-primary/20" : "justify-start bg-border"}`}>
            <span className={`h-5 w-5 rounded-full ${sound ? "bg-primary" : "bg-card"}`} />
          </button>} />
      </div>
      <div className="mx-3 mt-4 divide-y rounded-2xl bg-card px-4">
        <Row I={Lock} title="PIN kod o'rnatish" sub="O'rnatilmagan" />
        <Row I={CloudDownload} title="Ma'lumotlarni yuklash" sub="Google sheet / Excel" />
        <Row I={Archive} title="Ma'lumotlarni arxivlash" sub="Yangi holatga keltiriladi" />
      </div>
      <div className="mx-3 mt-4 rounded-2xl bg-card px-4"><Row I={MessageCircle} title="Telegram muhokama guruh" right={<span />} /></div>
    </div>
  );
}
