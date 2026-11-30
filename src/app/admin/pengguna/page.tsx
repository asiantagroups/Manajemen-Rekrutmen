import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/data";
import { deleteUser, setUserBlocked } from "@/app/actions/admin";
import { ActionButton } from "../Buttons";
import Search, { selectCls } from "../Search";

export const metadata = { title: "Pengguna — Admin" };
const roleLabel: Record<string, string> = { CANDIDATE: "Pencari kerja", EMPLOYER: "Perekrut", ADMIN: "Admin" };

export default async function PenggunaPage({ searchParams }: { searchParams: Promise<{ q?: string; peran?: string; status?: string }> }) {
  const { q = "", peran = "", status = "" } = await searchParams;
  const me = await getCurrentUser();
  const where: Prisma.UserWhereInput = {
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }),
    ...(peran && { role: peran }),
    ...(status === "diblokir" && { blocked: true }),
  };
  const users = await prisma.user.findMany({
    where, orderBy: { createdAt: "desc" }, take: 100,
    include: { company: { select: { name: true } }, _count: { select: { applications: true } } },
  });

  return (
    <div>
      <Search q={q} placeholder="Cari nama atau email">
        <select name="peran" defaultValue={peran} className={selectCls}>
          <option value="">Semua peran</option>
          {Object.entries(roleLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="status" defaultValue={status} className={selectCls}>
          <option value="">Semua status</option>
          <option value="diblokir">Diblokir</option>
        </select>
      </Search>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr><th className="px-4 py-3 font-medium">Pengguna</th><th className="px-4 py-3 font-medium">Peran</th><th className="px-4 py-3 font-medium">Aktivitas</th><th className="px-4 py-3 font-medium">Bergabung</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Tidak ada pengguna.</td></tr>}
            {users.map((u) => (
              <tr key={u.id} className={`border-t border-slate-100 ${u.blocked ? "bg-red-50/50" : ""}`}>
                <td className="px-4 py-3">
                  <div className="font-semibold">{u.name} {u.blocked && <span className="ml-1 text-xs text-red-600">(diblokir)</span>}</div>
                  <div className="text-xs text-slate-500">{u.email}{u.phone ? ` · ${u.phone}` : ""}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${u.role === "ADMIN" ? "bg-amber-50 text-amber-700" : u.role === "EMPLOYER" ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-600"}`}>{roleLabel[u.role]}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{u.role === "EMPLOYER" ? (u.company?.name ?? "-") : u.role === "CANDIDATE" ? `${u._count.applications} lamaran` : "-"}</td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  {u.id !== me?.id && u.role !== "ADMIN" && (
                    <div className="flex gap-2 justify-end">
                      {u.blocked ? (
                        <ActionButton action={setUserBlocked.bind(null, u.id, false)} label="Buka blokir" />
                      ) : (
                        <ActionButton action={setUserBlocked.bind(null, u.id, true)} label="Blokir" confirmText={`Blokir ${u.name}? Pengguna tidak akan bisa masuk.`} />
                      )}
                      <ActionButton action={deleteUser.bind(null, u.id)} label="Hapus" variant="danger"
                        confirmText={`Hapus ${u.name} secara permanen?${u.role === "EMPLOYER" ? " Perusahaan & semua lowongannya juga ikut terhapus." : " Semua lamarannya juga ikut terhapus."}`} />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-400">Menampilkan maksimal 100 pengguna terbaru. Gunakan pencarian untuk menemukan pengguna lain.</p>
    </div>
  );
}
