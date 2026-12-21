import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { postInputSchema } from "@/app/_lib/schemas";
import { requireAdmin } from "../../../_lib/auth";
import { errorResponse, parseJsonBody } from "../../../_lib/http";
import { toPostData } from "../../../_lib/posts";

type RouteParams = {
  params: Promise<{ id: string }>;
};

const NOT_FOUND = "投稿記事が見つかりません";

export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    await requireAdmin(req);
    const { id } = await routeParams.params;
    const input = await parseJsonBody(req, postInputSchema);
    const { categoryLinks, ...data } = await toPostData(input);
    const post = await prisma.post.update({
      where: { id },
      data: {
        ...data,
        categories: { deleteMany: {}, create: categoryLinks },
      },
    });
    return NextResponse.json(post);
  } catch (error) {
    return errorResponse(error, {
      fallback: "投稿記事の変更に失敗しました",
      notFound: NOT_FOUND,
    });
  }
};

export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    await requireAdmin(req);
    const { id } = await routeParams.params;
    const post = await prisma.post.delete({ where: { id } });
    return NextResponse.json({ msg: `「${post.title}」を削除しました。` });
  } catch (error) {
    return errorResponse(error, {
      fallback: "投稿記事の削除に失敗しました",
      notFound: NOT_FOUND,
    });
  }
};
