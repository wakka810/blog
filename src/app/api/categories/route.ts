import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { CategoryWithCount } from "@/app/_types/Category";
import { errorResponse } from "../_lib/http";

// デプロイ先で古い一覧が返らないよう、サーバ側のキャッシュを無効にする。
export const revalidate = 0;
export const dynamic = "force-dynamic";

export const GET = async () => {
  try {
    const rows = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { posts: true } },
      },
      orderBy: [{ name: "asc" }, { id: "asc" }],
    });
    const categories: CategoryWithCount[] = rows.map(({ _count, ...row }) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      postCount: _count.posts,
    }));
    return NextResponse.json(categories);
  } catch (error) {
    return errorResponse(error, { fallback: "カテゴリの取得に失敗しました" });
  }
};
