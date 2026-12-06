import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="mx-3 mt-3 grid grid-cols-[40px_1fr_40px] items-center rounded-2xl bg-card px-3 py-3 shadow-xs">
      <Link to="/" aria-label="Orqaga" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted">
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="text-center font-semibold">{title}</h1>
      <div className="flex justify-end">{right}</div>
    </div>
  );
}
