"use client";
import { useActionState, useState, useTransition } from "react";
import { saveNote, scheduleInterview } from "@/app/actions/employer";

const input = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500";

export function NoteBox({ applicationId, initial }: { applicationId: string; initial: string }) {
  const [note, setNote] = useState(initial);
  const [saved, setSaved] = useState(true);
  const [pending, start] = useTransition();
  return (
    <div className="mt-3">
      <textarea value={note} onChange={(e) => { setNote(e.target.value); setSaved(false); }} rows={6} className={input} placeholder="mis. Komunikasi bagus, perlu cek pengalaman React lebih dalam." />
      <div className="mt-2 flex items-center gap-3">
        <button
          disabled={pending || saved}
          onClick={() => start(async () => { await saveNote(applicationId, note); setSaved(true); })}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Simpan catatan"}
        </button>
        {saved && note && <span className="text-xs text-emerald-600">✓ Tersimpan</span>}
      </div>
    </div>
  );
}

export function InterviewForm({ applicationId, defaultAt, defaultInfo }: { applicationId: string; defaultAt: string; defaultInfo: string }) {
  const [state, action, pending] = useActionState(scheduleInterview, undefined);
  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <label className="block text-sm">Tanggal & jam (WIB)
        <input name="interviewAt" type="datetime-local" required defaultValue={defaultAt} className={`${input} mt-1`} />
      </label>
      <label className="block text-sm">Lokasi / link meeting
        <input name="interviewInfo" required defaultValue={defaultInfo} className={`${input} mt-1`} placeholder="mis. Google Meet: meet.google.com/xxx" />
      </label>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-600">✓ Undangan terkirim ke kandidat</p>}
      <button disabled={pending} className="w-full py-2.5 rounded-lg bg-amber-500 text-slate-900 text-sm font-semibold hover:bg-amber-400 disabled:opacity-60">
        {pending ? "Mengirim..." : defaultAt ? "Perbarui jadwal" : "Kirim undangan interview"}
      </button>
    </form>
  );
}
