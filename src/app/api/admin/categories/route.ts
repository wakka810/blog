import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { categoryInputSchema } from "@/app/_lib/schemas";
import { requireAdmin } from "../../_lib/auth";
import { errorResponse, parseJsonBody } from "../../_lib/http";

export const POST = async (req: NextRequest) => {
  try {
    await requireAdmin(req);
    const { name } = await parseJsonBody(req, categoryInputSchema);
    const category = await prisma.category.create({ data: { name } });
    return NextResponse.json(category);
  } catch (error) {
    return errorResponse(error, {
      fallback: "カテゴリの作成に失敗しました",
      conflict: "同じ名前のカテゴリが既に存在します",
    });
  }
};
