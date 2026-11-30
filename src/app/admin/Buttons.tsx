"use client";
import { useTransition } from "react";

/** Tombol aksi admin dengan konfirmasi opsional. */
export function ActionButton({
  action, label, confirmText, variant = "default",
}: { action: () => Promise<void>; label: string; confirmText?: string; variant?: "default" | "danger" | "primary" }) {
  const [pending, start] = useTransition();
  const cls = {
    default: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-red-50 text-red-700 hover:bg-red-100",
    primary: "bg-brand-600 text-white hover:bg-brand-700",
  }[variant];
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirmText && !confirm(confirmText)) return;
        start(async () => {
          try { await action(); } catch (e) { alert((e as Error).message); }
        });
      }}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${cls}`}
    >
      {pending ? "..." : label}
    </button>
  );
}
