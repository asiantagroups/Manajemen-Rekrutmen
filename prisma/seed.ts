import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { companies, jobs } from "./seed-data";

const prisma = new PrismaClient();

// Mode default (lokal): reset database dan isi data contoh + akun demo (sandi: password123).
// Mode --if-empty (dipakai saat build produksi): hanya jalan jika SEED_DEMO="true" DAN database masih kosong.
// Di mode ini akun demo diberi sandi acak yang tidak dipublikasikan, supaya tidak bisa dipakai login.
const ifEmpty = process.argv.includes("--if-empty");

async function main() {
  if (ifEmpty) {
    if (process.env.SEED_DEMO !== "true") return console.log("Seed dilewati (SEED_DEMO bukan \"true\").");
    if ((await prisma.company.count()) > 0) return console.log("Seed dilewati (database sudah berisi data).");
  }
  await prisma.notification.deleteMany();
  await prisma.savedJob.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(ifEmpty ? randomBytes(24).toString("hex") : "password123", 10);

  await prisma.user.create({
    data: { name: "Admin HRD", email: "admin@demo.id", passwordHash, role: "ADMIN" },
  });

  const employer = await prisma.user.create({
    data: { name: "Rina Perekrut", email: "perekrut@demo.id", passwordHash, role: "EMPLOYER", phone: "081200000001" },
  });
  await prisma.user.create({
    data: {
      name: "Budi Kandidat", email: "kandidat@demo.id", passwordHash, role: "CANDIDATE", phone: "081200000002",
      headline: "Frontend Developer · 2 tahun pengalaman", location: "Jakarta Selatan",
      about: "Developer yang senang membangun antarmuka yang cepat dan mudah dipakai.",
      skills: JSON.stringify(["React", "TypeScript", "Tailwind CSS", "Figma"]),
      experiences: { create: [{ title: "Frontend Developer", company: "PT Contoh Digital", startDate: "2024-03", endDate: null, description: "Membangun dashboard internal dengan React." }] },
      educations: { create: [{ school: "Universitas Indonesia", degree: "S1", field: "Ilmu Komputer", startYear: 2019, endYear: 2023 }] },
    },
  });

  for (const c of companies) {
    await prisma.company.create({
      data: {
        ...c,
        benefits: JSON.stringify(c.benefits),
        ownerId: c.id === "nusantara-digital" ? employer.id : null,
        verified: ["nusantara-digital", "bank-maju", "kopi-kita"].includes(c.id),
      },
    });
  }

  for (const j of jobs) {
    const { id: _id, postedDaysAgo, applicants: _a, skills, responsibilities, requirements, ...rest } = j;
    await prisma.job.create({
      data: {
        ...rest,
        skills: JSON.stringify(skills),
        responsibilities: JSON.stringify(responsibilities),
        requirements: JSON.stringify(requirements),
        createdAt: new Date(Date.now() - postedDaysAgo * 86_400_000),
      },
    });
  }

  console.log(`Seed selesai: ${companies.length} perusahaan, ${jobs.length} lowongan, 3 akun demo.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
