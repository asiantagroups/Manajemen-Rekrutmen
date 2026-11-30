import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "./AuthForm";

export const metadata = { title: "Masuk — HRD Recruitment" };

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ next?: string; peran?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : user.role === "EMPLOYER" ? "/rekruter" : "/lowongan");
  const sp = await searchParams;
  return <AuthForm next={sp.next ?? ""} initialRole={sp.peran === "perekrut" ? "EMPLOYER" : "CANDIDATE"} />;
}
