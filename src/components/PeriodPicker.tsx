import { useState } from "react";
import { MonthPicker } from "@/components/MonthPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { dateKey, isFuturePeriod, PERIODS, type TimePeriod } from "@/lib/time-period";

export function PeriodPicker({ value, period, onChange, onClose }: {
  value: Date; period: TimePeriod; onChange: (value: Date) => void; onClose: () => void;
}) {
  const now = new Date();
  const [draft, setDraft] = useState(period === "yearly" ? String(value.getFullYear()) : dateKey(value));
  const selected = period === "yearly" ? new Date(Number(draft), 0, 1) : new Date(`${draft}T00:00:00`);
  const valid = draft !== "" && Number.isFinite(selected.getTime()) && !isFuturePeriod(selected, period)
    && (period !== "yearly" || (Number.isInteger(Number(draft)) && Number(draft) >= 1900));
  if (period === "monthly") return <MonthPicker value={{ y: value.getFullYear(), m: value.getMonth() }}
    onClose={onClose} onChange={(month) => onChange(new Date(month.y, month.m, 1))} />;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-sm" aria-describedby={undefined}>
      <DialogTitle>{PERIODS[period]} davr</DialogTitle>
      <label className="grid gap-2 text-sm">
        {period === "yearly" ? "Yil" : period === "weekly" ? "Haftadagi sana" : "Sana"}
        <Input type={period === "yearly" ? "number" : "date"} value={draft}
          min={period === "yearly" ? "1900" : undefined} max={period === "yearly" ? now.getFullYear() : dateKey(now)}
          onChange={(event) => setDraft(event.target.value)} />
      </label>
      <Button disabled={!valid} onClick={() => { if (valid) { onChange(selected); onClose(); } }}>Tanlash</Button>
      <Button variant="outline" onClick={() => { onChange(now); onClose(); }}>Joriy davr</Button>
    </DialogContent>
  </Dialog>;
}