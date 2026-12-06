import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES, type TxType, type Tx } from "@/lib/store";

const LABELS: Record<TxType, string> = { income: "Kirim", expense: "Chiqim", saving: "Jamg'arma", debt: "Qarzdorlik" };

export function AddSheet({ initial, onClose, onSave }: { initial: TxType; onClose: () => void; onSave: (t: Omit<Tx, "id">) => void }) {
  const [type, setType] = useState<TxType>(initial);
  const [category, setCategory] = useState(CATEGORIES[initial][0] ?? "Boshqa");
  const [amount, setAmount] = useState("");
  const submit = () => {
    const n = Number(amount.replace(/\s/g, ""));
    if (!n || n <= 0) return;
    onSave({ type, category, amount: n, date: new Date().toISOString().slice(0, 10) });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Yangi o'tkazma</h2>
          <button onClick={onClose} aria-label="Yopish"><X className="h-5 w-5" /></button>
        </div>
        <div className="mb-4 grid grid-cols-4 gap-2">
          {(Object.keys(LABELS) as TxType[]).map((t) => (
            <button key={t} onClick={() => { setType(t); setCategory(CATEGORIES[t][0] ?? "Boshqa"); }}
              className={`rounded-xl py-2 text-xs font-medium ${type === t ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {LABELS[t]}
            </button>
          ))}
        </div>
        <label className="text-sm text-muted-foreground">Summa (uzs)</label>
        <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="0" className="mb-4 mt-1 w-full rounded-xl border bg-background px-4 py-3 text-2xl font-semibold outline-hidden focus:border-primary" />
        <label className="text-sm text-muted-foreground">Kategoriya</label>
        <div className="mb-5 mt-2 flex flex-wrap gap-2">
          {CATEGORIES[type].map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={`rounded-full border px-3 py-1.5 text-sm ${category === c ? "border-primary bg-primary/10 text-primary" : ""}`}>{c}</button>
          ))}
        </div>
        <button onClick={submit} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Saqlash</button>
      </div>
    </div>
  );
}
