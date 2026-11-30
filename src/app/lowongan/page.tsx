import { Suspense } from "react";
import JobsExplorer from "./JobsExplorer";
import { listJobs } from "@/lib/jobs";

export const metadata = { title: "Cari Lowongan — Rekrutin" };
export const dynamic = "force-dynamic";

export default async function LowonganPage() {
  const jobs = await listJobs();
  return (
    <Suspense>
      <JobsExplorer jobs={jobs} />
    </Suspense>
  );
}
