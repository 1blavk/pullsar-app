import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTHS } from "@/lib/store";

type YM = { y: number; m: number };
export function MonthPicker({ value, onClose, onChange }: { value: YM; onClose: () => void; onChange: (v: YM) => void }) {
  const [year, setYear] = useState(value.y);
  const now = new Date();
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <button aria-label="Oldingi yil" onClick={() => setYear(year - 1)} className="rounded-full p-2 hover:bg-muted"><ChevronLeft className="h-5 w-5" /></button>
          <h2 className="text-lg font-semibold">{year}</h2>
          <button aria-label="Keyingi yil" onClick={() => setYear(year + 1)} className="rounded-full p-2 hover:bg-muted"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {MONTHS.map((name, m) => {
            const active = value.y === year && value.m === m;
            return (
              <button key={name} onClick={() => { onChange({ y: year, m }); onClose(); }}
                className={`rounded-xl py-3 text-sm font-medium ${active ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{name}</button>
            );
          })}
        </div>
        <button onClick={() => { onChange({ y: now.getFullYear(), m: now.getMonth() }); onClose(); }}
          className="mt-4 w-full rounded-xl border py-3 text-sm font-semibold text-primary">Joriy oy</button>
      </div>
    </div>
  );
}
