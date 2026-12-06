import { useEffect, useState } from "react";
import { Delete, Lock } from "lucide-react";

export function PinPad({ title, subtitle, error, onComplete, onCancel }: {
  title: string; subtitle?: string; error?: string | undefined; onComplete: (pin: string) => void; onCancel?: () => void;
}) {
  const [pin, setPin] = useState("");
  useEffect(() => { if (error) setPin(""); }, [error]);
  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) setTimeout(() => { onComplete(next); setPin(""); }, 150);
  };
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-card px-8">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Lock className="h-7 w-7" /></span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className={`mt-1 h-5 text-sm ${error ? "text-expense" : "text-muted-foreground"}`}>{error ?? subtitle}</p>
      <div className="my-8 flex gap-4" aria-label="PIN">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full border-2 border-primary ${i < pin.length ? "bg-primary" : ""}`} />
        ))}
      </div>
      <div className="grid w-full max-w-72 grid-cols-3 gap-4">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => press(d)} className="h-16 rounded-full bg-muted text-2xl font-semibold active:bg-primary/20">{d}</button>
        ))}
        <button onClick={onCancel} className={`text-sm font-medium text-muted-foreground ${onCancel ? "" : "invisible"}`}>Bekor qilish</button>
        <button onClick={() => press("0")} className="h-16 rounded-full bg-muted text-2xl font-semibold active:bg-primary/20">0</button>
        <button aria-label="O'chirish" onClick={() => setPin(pin.slice(0, -1))} className="flex items-center justify-center"><Delete className="h-6 w-6" /></button>
      </div>
    </div>
  );
}
