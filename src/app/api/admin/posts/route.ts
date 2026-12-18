import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { postInputSchema } from "@/app/_lib/schemas";
import { requireAdmin } from "../../_lib/auth";
import { errorResponse, parseJsonBody } from "../../_lib/http";
import { toPostData } from "../../_lib/posts";

export const POST = async (req: NextRequest) => {
  try {
    await requireAdmin(req);
    const input = await parseJsonBody(req, postInputSchema);
    const { categoryLinks, ...data } = await toPostData(input);
    const post = await prisma.post.create({
      data: { ...data, categories: { create: categoryLinks } },
    });
    return NextResponse.json(post);
  } catch (error) {
    return errorResponse(error, { fallback: "投稿記事の作成に失敗しました" });
  }
};
