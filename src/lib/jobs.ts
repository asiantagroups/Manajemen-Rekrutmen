import "server-only";
import type { Company, Job, Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { CompanyView, JobView } from "./data";

const arr = (s: string): string[] => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export function toCompanyView(c: Company): CompanyView {
  return {
    id: c.id,
    name: c.name,
    industry: c.industry,
    size: c.size,
    location: c.location,
    website: c.website,
    color: c.color,
    about: c.about,
    benefits: arr(c.benefits),
    verified: c.verified,
  };
}

export function toJobView(j: Job & { company: Company; _count?: { applications: number } }): JobView {
  return {
    id: j.id,
    title: j.title,
    company: toCompanyView(j.company),
    category: j.category,
    location: j.location,
    type: j.type,
    mode: j.mode,
    level: j.level,
    salaryMin: j.salaryMin,
    salaryMax: j.salaryMax,
    showSalary: j.showSalary,
    skills: arr(j.skills),
    description: j.description,
    responsibilities: arr(j.responsibilities),
    requirements: arr(j.requirements),
    education: j.education,
    experience: j.experience,
    status: j.status,
    createdAt: j.createdAt.toISOString(),
    applicants: j._count?.applications ?? 0,
  };
}

const include = { company: true, _count: { select: { applications: true } } } satisfies Prisma.JobInclude;

export async function listJobs(where: Prisma.JobWhereInput = {}, take?: number) {
  const rows = await prisma.job.findMany({
    where: { status: "OPEN", ...where },
    include,
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map(toJobView);
}

export async function getJobView(id: string) {
  const j = await prisma.job.findUnique({ where: { id }, include });
  return j ? toJobView(j) : null;
}

export async function listCompanies() {
  const rows = await prisma.company.findMany({
    include: { _count: { select: { jobs: { where: { status: "OPEN" } } } } },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((c) => ({ ...toCompanyView(c), openJobs: c._count.jobs }));
}

export async function getCompanyView(id: string) {
  const c = await prisma.company.findUnique({ where: { id } });
  return c ? toCompanyView(c) : null;
}
