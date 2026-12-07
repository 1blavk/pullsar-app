import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTHS } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { isFutureMonth, type YearMonth } from "@/lib/month-navigation";

export function MonthPicker({ value, onClose, onChange }: { value: YearMonth; onClose: () => void; onChange: (v: YearMonth) => void }) {
  const [year, setYear] = useState(value.y);
  const now = new Date();
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <Button variant="ghost" size="icon" aria-label="Oldingi yil" onClick={() => setYear(year - 1)} className="rounded-full"><ChevronLeft className="h-5 w-5" /></Button>
          <h2 className="text-lg font-semibold">{year}</h2>
          <Button variant="ghost" size="icon" aria-label="Keyingi yil" disabled={year >= now.getFullYear()} onClick={() => setYear((current) => Math.min(current + 1, now.getFullYear()))} className="rounded-full"><ChevronRight className="h-5 w-5" /></Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {MONTHS.map((name, m) => {
            const active = value.y === year && value.m === m;
            return (
              <Button key={name} variant={active ? "default" : "secondary"} disabled={isFutureMonth({ y: year, m }, now)} onClick={() => { onChange({ y: year, m }); onClose(); }}
                className={`h-auto rounded-xl py-3 text-sm font-medium ${active ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{name}</Button>
            );
          })}
        </div>
        <Button variant="outline" onClick={() => { onChange({ y: now.getFullYear(), m: now.getMonth() }); onClose(); }}
          className="mt-4 h-auto w-full rounded-xl border py-3 text-sm font-semibold text-primary">Joriy oy</Button>
      </div>
    </div>
  );
}
