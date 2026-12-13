import { z } from "zod";
import { isBlankHtml } from "./html";
import { isImageLocation } from "./url";

export const TITLE_MAX = 100;
const CONTENT_MAX = 100_000;
export const CATEGORY_NAME_MIN = 2;
export const CATEGORY_NAME_MAX = 16;

export const postInputSchema = z.object({
  title: z
    .string("タイトルを入力してください")
    .trim()
    .min(1, "タイトルを入力してください")
    .max(TITLE_MAX, `タイトルは${TITLE_MAX}文字以内で入力してください`),
  content: z
    .string("本文を入力してください")
    .max(CONTENT_MAX, "本文が長すぎます")
    .refine((html) => !isBlankHtml(html), "本文を入力してください"),
  coverImageURL: z
    .string("カバー画像のURLを入力してください")
    .trim()
    .min(1, "カバー画像のURLを入力してください")
    .max(2000, "URLが長すぎます")
    .refine(
      isImageLocation,
      "http(s):// で始まるURLか、/ で始まるサイト内パスを入力してください",
    ),
  categoryIds: z
    .array(z.string().min(1), "カテゴリの指定が正しくありません")
    .max(50, "カテゴリが多すぎます")
    .transform((ids) => [...new Set(ids)]),
});

export type PostInput = z.output<typeof postInputSchema>;
export type PostFormValues = z.input<typeof postInputSchema>;

export const categoryInputSchema = z.object({
  name: z
    .string("カテゴリ名を入力してください")
    .trim()
    .min(
      CATEGORY_NAME_MIN,
      `${CATEGORY_NAME_MIN}文字以上${CATEGORY_NAME_MAX}文字以内で入力してください`,
    )
    .max(
      CATEGORY_NAME_MAX,
      `${CATEGORY_NAME_MIN}文字以上${CATEGORY_NAME_MAX}文字以内で入力してください`,
    ),
});

export type CategoryInput = z.output<typeof categoryInputSchema>;

export const toFieldErrors = (error: z.ZodError): Record<string, string> => {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    fieldErrors[field] ??= issue.message;
  }
  return fieldErrors;
};
