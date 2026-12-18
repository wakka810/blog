import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

// 公開デモではビルド時に作成したサンプル DB (SQLite) だけを読み取る。それ以外は PostgreSQL に接続する。
const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";
const url = isDemo ? "file:./demo.db" : process.env.DATABASE_URL!;

const adapter = url.startsWith("file:")
  ? new PrismaBetterSqlite3({ url, readonly: isDemo })
  : new PrismaPg({ connectionString: url });

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
