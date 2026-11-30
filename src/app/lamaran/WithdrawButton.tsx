"use client";
import { useTransition } from "react";
import { withdrawApplication } from "@/app/actions/candidate";

export default function WithdrawButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => confirm("Tarik lamaran ini?") && start(() => withdrawApplication(id))}
      className="text-xs text-red-500 hover:underline disabled:opacity-50"
    >
      {pending ? "Menarik..." : "Tarik lamaran"}
    </button>
  );
}
