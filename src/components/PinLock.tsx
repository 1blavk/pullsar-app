import { useEffect, useState } from "react";
import { PinPad } from "./PinPad";
import { checkPin, hasPin } from "@/lib/pin";

export function PinLock() {
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState<string>();
  useEffect(() => { setLocked(hasPin()); }, []);
  if (!locked) return null;
  return (
    <PinPad title="PIN kodni kiriting" subtitle="Pulsar'ga kirish uchun" error={error}
      onComplete={async (p) => { if (await checkPin(p)) { setLocked(false); setError(undefined); } else setError("Noto'g'ri PIN kod"); }} />
  );
}
