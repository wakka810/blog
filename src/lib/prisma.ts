import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

// 公開デモではビルド時に作成したサンプル DB だけを読み取る。
const adapter = new PrismaBetterSqlite3(
  process.env.NEXT_PUBLIC_DEMO === "1"
    ? { url: "file:./demo.db", readonly: true }
    : { url: process.env.DATABASE_URL || "file:./dev.db" },
);

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
