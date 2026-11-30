import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/data";
import { markAllRead } from "@/app/actions/notifications";

export const metadata = { title: "Notifikasi — HRD Recruitment" };

export default async function NotifikasiPage() {
  const user = await requireUser(undefined, "/notifikasi");
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  const unread = items.filter((n) => !n.read).length;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifikasi</h1>
        {unread > 0 && (
          <form action={markAllRead}>
            <button className="text-sm font-semibold text-brand-600 hover:underline">Tandai semua dibaca</button>
          </form>
        )}
      </div>
      {items.length === 0 ? (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <div className="text-4xl">🔔</div>
          <p className="mt-3">Belum ada notifikasi.</p>
        </div>
      ) : (
        <ul className="mt-6 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {items.map((n) => (
            <li key={n.id} className={n.read ? "" : "bg-brand-50"}>
              <Link href={n.link || "#"} className="flex gap-3 px-5 py-4 hover:bg-slate-50">
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? "bg-transparent" : "bg-brand-600"}`} />
                <div className="min-w-0">
                  <div className="font-semibold text-sm">{n.title}</div>
                  <div className="text-sm text-slate-600">{n.body}</div>
                  <div className="text-xs text-slate-400 mt-1">{timeAgo(n.createdAt)}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
