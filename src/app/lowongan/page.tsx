import { Suspense } from "react";
import JobsExplorer from "./JobsExplorer";

export const metadata = { title: "Cari Lowongan — Rekrutin" };

export default function LowonganPage() {
  return (
    <Suspense>
      <JobsExplorer />
    </Suspense>
  );
}
