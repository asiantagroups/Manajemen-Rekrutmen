import { Suspense } from "react";
import JobsExplorer from "./JobsExplorer";
import { listJobs } from "@/lib/jobs";

export const metadata = { title: "Cari Lowongan — HRD Recruitment" };
export const dynamic = "force-dynamic";

export default async function LowonganPage() {
  const jobs = await listJobs();
  return (
    <Suspense>
      <JobsExplorer jobs={jobs} />
    </Suspense>
  );
}
