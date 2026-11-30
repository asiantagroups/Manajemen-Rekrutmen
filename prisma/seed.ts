import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { companies, jobs } from "./seed-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.savedJob.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const employer = await prisma.user.create({
    data: { name: "Rina Perekrut", email: "perekrut@demo.id", passwordHash, role: "EMPLOYER", phone: "081200000001" },
  });
  await prisma.user.create({
    data: { name: "Budi Kandidat", email: "kandidat@demo.id", passwordHash, role: "CANDIDATE", phone: "081200000002" },
  });

  for (const c of companies) {
    await prisma.company.create({
      data: {
        ...c,
        benefits: JSON.stringify(c.benefits),
        ownerId: c.id === "nusantara-digital" ? employer.id : null,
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

  console.log(`Seed selesai: ${companies.length} perusahaan, ${jobs.length} lowongan, 2 akun demo.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
