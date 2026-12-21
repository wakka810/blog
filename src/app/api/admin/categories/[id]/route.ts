import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { categoryInputSchema } from "@/app/_lib/schemas";
import { requireAdmin } from "../../../_lib/auth";
import { errorResponse, parseJsonBody } from "../../../_lib/http";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    await requireAdmin(req);
    const { id } = await routeParams.params;
    const { name } = await parseJsonBody(req, categoryInputSchema);
    const category = await prisma.category.update({
      where: { id },
      data: { name },
    });
    return NextResponse.json(category);
  } catch (error) {
    return errorResponse(error, {
      fallback: "カテゴリの名前変更に失敗しました",
      notFound: "カテゴリが見つかりません",
      conflict: "同じ名前のカテゴリが既に存在します",
    });
  }
};

export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  try {
    await requireAdmin(req);
    const { id } = await routeParams.params;
    const category = await prisma.category.delete({ where: { id } });
    return NextResponse.json({ msg: `「${category.name}」を削除しました。` });
  } catch (error) {
    return errorResponse(error, {
      fallback: "カテゴリの削除に失敗しました",
      notFound: "カテゴリが見つかりません",
    });
  }
};
