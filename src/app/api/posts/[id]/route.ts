import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, HttpError } from "../../_lib/http";
import { postSelect, toPostDetail } from "../../_lib/posts";

type RouteParams = {
  params: Promise<{ id: string }>;
};

const linkSelect = { id: true, title: true } as const;

// デプロイ先で古い一覧が返らないよう、サーバ側のキャッシュを無効にする。
export const revalidate = 0;
export const dynamic = "force-dynamic";

export const GET = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    const { id } = await routeParams.params;
    const post = await prisma.post.findUnique({
      where: { id },
      select: postSelect,
    });
    if (!post) {
      throw new HttpError(404, `id='${id}'の投稿記事は見つかりませんでした`);
    }

    const [newer, older] = await Promise.all([
      prisma.post.findFirst({
        where: { createdAt: { gt: post.createdAt } },
        orderBy: { createdAt: "asc" },
        select: linkSelect,
      }),
      prisma.post.findFirst({
        where: { createdAt: { lt: post.createdAt } },
        orderBy: { createdAt: "desc" },
        select: linkSelect,
      }),
    ]);
    return NextResponse.json(toPostDetail(post, newer, older));
  } catch (error) {
    return errorResponse(error, { fallback: "投稿記事の取得に失敗しました" });
  }
};
