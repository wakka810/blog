import { NextResponse, type NextRequest } from "next/server";
import { parsePostListQuery } from "@/app/_lib/postQuery";
import { errorResponse } from "../_lib/http";
import { findPostPage, toPostSummary } from "../_lib/posts";

// デプロイ先で古い一覧が返らないよう、サーバ側のキャッシュを無効にする。
export const revalidate = 0;
export const dynamic = "force-dynamic";

export const GET = async (req: NextRequest) => {
  try {
    const query = parsePostListQuery(req.nextUrl.searchParams);
    const { rows, total } = await findPostPage(query);
    return NextResponse.json(rows.map(toPostSummary), {
      headers: {
        "X-Total-Count": String(total),
        "X-Total-Pages": String(Math.max(1, Math.ceil(total / query.pageSize))),
      },
    });
  } catch (error) {
    return errorResponse(error, {
      fallback: "投稿記事の一覧の取得に失敗しました",
    });
  }
};
