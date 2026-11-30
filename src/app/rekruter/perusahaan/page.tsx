import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCompanyView } from "@/lib/jobs";
import CompanyForm from "./CompanyForm";

export const metadata = { title: "Profil Perusahaan — HRD Recruitment" };

export default async function CompanyProfilePage() {
  const user = await requireUser("EMPLOYER", "/rekruter/perusahaan");
  const company = user.company ? await getCompanyView(user.company.id) : null;
  if (!company) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Profil perusahaan</h1>
      <p className="text-slate-500">Profil ini tampil di halaman publik perusahaan dan setiap lowongan.</p>
      <CompanyForm company={company} />
    </div>
  );
}
