import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PinPad } from "@/components/PinPad";
import { hasPin, setPin, clearPin, checkPin } from "@/lib/pin";
import { LogOut, User, FileText, PiggyBank, Globe, DollarSign, Vibrate, Lock, CloudDownload, Archive, MessageCircle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Calendar } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isTimePeriod, PERIODS, useTimePeriod } from "@/lib/time-period";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Sozlamalar — Pulsar" }, { name: "description", content: "Pulsar sozlamalari." }, { property: "og:title", content: "Sozlamalar — Pulsar" }, { property: "og:description", content: "Pulsar sozlamalari." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

function Row({ I, title, sub, right, onClick }: { I: typeof Lock; title: string; sub?: string; right?: React.ReactNode; onClick?: () => void }) {
  return (
    <div onClick={onClick} role={onClick ? "button" : undefined} className={`flex items-center gap-3 py-3 ${onClick ? "cursor-pointer" : ""}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><I className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{title}</p>{sub && <p className="text-sm text-muted-foreground">{sub}</p>}</div>
      {right ?? <ChevronRight className="h-5 w-5 text-muted-foreground" />}
    </div>
  );
}

function SettingsPage() {
  const { period, changePeriod } = useTimePeriod();
  const [sound, setSound] = useState(true);
  const [pinOn, setPinOn] = useState(false);
  useEffect(() => { setPinOn(hasPin()); }, []);
  // flow: "verify" (to remove), "new", "confirm"
  const [flow, setFlow] = useState<null | "verify" | "new" | "confirm">(null);
  const [first, setFirst] = useState("");
  const [err, setErr] = useState<string>();
  const close = () => { setFlow(null); setErr(undefined); setFirst(""); };
  const onPin = async (p: string) => {
    if (flow === "verify") {
      if (await checkPin(p)) { clearPin(); setPinOn(false); close(); } else setErr("Noto'g'ri PIN kod");
    } else if (flow === "new") { setFirst(p); setErr(undefined); setFlow("confirm"); }
    else if (flow === "confirm") {
      if (p === first) { await setPin(p); setPinOn(true); close(); } else { setErr("PIN kodlar mos kelmadi"); setFlow("new"); }
    }
  };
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
        <Row I={Calendar} title="Hisob davri" right={
          <Select value={period} onValueChange={(value) => { if (isTimePeriod(value)) changePeriod(value); }}>
            <SelectTrigger aria-label="Hisob davri" className="w-32 shrink-0"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(PERIODS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent>
          </Select>
        } />
        <Row I={Vibrate} title="Ovoz va tebranish" sub={sound ? "Yoniq" : "O'chiq"} right={
          <button role="switch" aria-checked={sound} onClick={() => setSound(!sound)} className={`flex h-6 w-10 items-center rounded-full p-0.5 ${sound ? "justify-end bg-primary/20" : "justify-start bg-border"}`}>
            <span className={`h-5 w-5 rounded-full ${sound ? "bg-primary" : "bg-card"}`} />
          </button>} />
      </div>
      <div className="mx-3 mt-4 divide-y rounded-2xl bg-card px-4">
        <Row I={Lock} title={pinOn ? "PIN kodni o'chirish" : "PIN kod o'rnatish"} sub={pinOn ? "O'rnatilgan" : "O'rnatilmagan"} onClick={() => setFlow(pinOn ? "verify" : "new")} />
        <Row I={CloudDownload} title="Ma'lumotlarni yuklash" sub="Google sheet / Excel" />
        <Row I={Archive} title="Ma'lumotlarni arxivlash" sub="Yangi holatga keltiriladi" />
      </div>
      {flow && (
        <PinPad key={flow} onCancel={close} error={err} onComplete={onPin}
          title={flow === "verify" ? "Joriy PIN kodni kiriting" : flow === "new" ? "Yangi PIN kod" : "PIN kodni tasdiqlang"}
          subtitle={flow === "confirm" ? "PIN kodni qayta kiriting" : "4 xonali kod"} />
      )}
      <div className="mx-3 mt-4 rounded-2xl bg-card px-4"><Row I={MessageCircle} title="Telegram muhokama guruh" right={<span />} /></div>
    </div>
  );
}
