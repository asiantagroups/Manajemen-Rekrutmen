import "server-only";
import { prisma } from "./db";

export async function notify(userId: string | null | undefined, title: string, body: string, link = "") {
  if (!userId) return;
  await prisma.notification.create({ data: { userId, title, body, link } });
}
