import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const existingClient = globalForPrisma.prisma;
const isClientUpToDate =
  existingClient &&
  typeof (existingClient as unknown as Record<string, unknown>).user === "object";

export const prisma = isClientUpToDate
  ? existingClient
  : new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
