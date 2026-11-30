import Link from "next/link";
import { requireUser } from "@/lib/auth";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser("ADMIN", "/admin");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Panel Admin</p>
          <Link href="/admin" className="text-2xl font-bold">HRD Recruitment</Link>
        </div>
        <AdminNav />
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
