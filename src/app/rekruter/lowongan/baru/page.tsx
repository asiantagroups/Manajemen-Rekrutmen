import Link from "next/link";
import { requireUser } from "@/lib/auth";
import JobForm from "./JobForm";

export const metadata = { title: "Pasang Lowongan — HRD Recruitment" };

export default async function NewJobPage() {
  const user = await requireUser("EMPLOYER", "/rekruter/lowongan/baru");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/rekruter" className="text-sm text-slate-500 hover:text-slate-900">← Dashboard</Link>
      <h1 className="mt-2 text-3xl font-bold">Pasang lowongan baru</h1>
      <p className="text-slate-500">untuk {user.company?.name}</p>
      <JobForm />
    </div>
  );
}
