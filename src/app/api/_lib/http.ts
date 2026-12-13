import { NextResponse, type NextRequest } from "next/server";
import type { ZodType } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { toFieldErrors } from "@/app/_lib/schemas";

export class HttpError extends Error {
  readonly status: number;
  readonly issues?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    issues?: Record<string, string>,
  ) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

export const parseJsonBody = async <T>(
  req: NextRequest,
  schema: ZodType<T>,
): Promise<T> => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "リクエストボディをJSONとして解釈できません");
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(
      400,
      "入力内容を確認してください",
      toFieldErrors(result.error),
    );
  }
  return result.data;
};

type ErrorMessages = {
  fallback: string;
  notFound?: string;
  conflict?: string;
};

export const errorResponse = (
  error: unknown,
  messages: ErrorMessages,
): NextResponse => {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message, ...(error.issues && { issues: error.issues }) },
      { status: error.status },
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025" && messages.notFound) {
      return NextResponse.json({ error: messages.notFound }, { status: 404 });
    }
    if (error.code === "P2002" && messages.conflict) {
      return NextResponse.json({ error: messages.conflict }, { status: 409 });
    }
  }
  console.error(error);
  return NextResponse.json({ error: messages.fallback }, { status: 500 });
};
