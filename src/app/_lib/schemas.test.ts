import assert from "node:assert/strict";
import { test } from "node:test";
import { categoryInputSchema, postInputSchema, toFieldErrors } from "./schemas";

const validPost = {
  title: "タイトル",
  content: "<p>本文</p>",
  coverImageKey: "https://example.com/cover.png",
  categoryIds: ["a", "b"],
};

test("正しい入力はそのまま通り、前後の空白は取り除かれる", () => {
  const result = postInputSchema.parse({ ...validPost, title: "  タイトル  " });
  assert.equal(result.title, "タイトル");
});

test("カテゴリIDの重複は1つにまとめる", () => {
  const result = postInputSchema.parse({
    ...validPost,
    categoryIds: ["a", "a", "b"],
  });
  assert.deepEqual(result.categoryIds, ["a", "b"]);
});

test("サイト内パスのカバー画像を受け付ける", () => {
  const result = postInputSchema.safeParse({
    ...validPost,
    coverImageKey: "/covers/a.svg",
  });
  assert.equal(result.success, true);
});

test("アップロードした画像のキーを受け付ける", () => {
  const key = `private/${"0123456789abcdef".repeat(4)}`;
  assert.equal(
    postInputSchema.safeParse({ ...validPost, coverImageKey: key }).success,
    true,
  );
  for (const coverImageKey of ["private/abc", `public/${"a".repeat(64)}`]) {
    assert.equal(
      postInputSchema.safeParse({ ...validPost, coverImageKey }).success,
      false,
      coverImageKey,
    );
  }
});

test("空のタイトル、空の本文、不正なURLを項目ごとに報告する", () => {
  const result = postInputSchema.safeParse({
    title: "   ",
    content: "<p></p>",
    coverImageKey: "javascript:alert(1)",
    categoryIds: [],
  });
  assert.equal(result.success, false);
  if (result.success) return;
  const errors = toFieldErrors(result.error);
  assert.deepEqual(Object.keys(errors).sort(), [
    "content",
    "coverImageKey",
    "title",
  ]);
});

test("プロトコル相対URL (//example.com) は受け付けない", () => {
  const result = postInputSchema.safeParse({
    ...validPost,
    coverImageKey: "//example.com/a.png",
  });
  assert.equal(result.success, false);
});

test("項目が欠けている場合も日本語のメッセージになる", () => {
  const result = postInputSchema.safeParse({});
  assert.equal(result.success, false);
  if (result.success) return;
  const errors = toFieldErrors(result.error);
  assert.equal(errors.title, "タイトルを入力してください");
  assert.equal(errors.categoryIds, "カテゴリの指定が正しくありません");
});

test("カテゴリ名は2文字以上16文字以内", () => {
  assert.equal(categoryInputSchema.safeParse({ name: "a" }).success, false);
  assert.equal(categoryInputSchema.safeParse({ name: " ab " }).success, true);
  assert.equal(
    categoryInputSchema.safeParse({ name: "あ".repeat(16) }).success,
    true,
  );
  assert.equal(
    categoryInputSchema.safeParse({ name: "あ".repeat(17) }).success,
    false,
  );
});
