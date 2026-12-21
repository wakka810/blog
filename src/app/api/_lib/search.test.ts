import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesKeyword } from "./search";

const post = (title: string, content: string) => ({ title, content });

test("タイトルと本文の文字に、大文字小文字を区別せずに一致する", () => {
  assert.equal(
    matchesKeyword(post("Prisma の使い方", "<p>本文</p>"), "prisma"),
    true,
  );
  assert.equal(
    matchesKeyword(post("題名", "<p>SWR で再取得</p>"), "swr"),
    true,
  );
  assert.equal(matchesKeyword(post("題名", "<p>本文</p>"), "React"), false);
});

test("タグ名や属性には一致しない", () => {
  const html = '<p><strong>太字</strong> と <a href="/about">About</a></p>';
  assert.equal(matchesKeyword(post("題名", html), "strong"), false);
  assert.equal(matchesKeyword(post("題名", html), "href"), false);
  assert.equal(matchesKeyword(post("題名", html), "<"), false);
});

test("実体参照は元の文字として扱う", () => {
  const html = "<p>A &amp; B</p>";
  assert.equal(matchesKeyword(post("題名", html), "&"), true);
  assert.equal(matchesKeyword(post("題名", html), "amp"), false);
});

test("% と _ は任意の文字ではなく、その文字として扱う", () => {
  assert.equal(matchesKeyword(post("Prisma", "<p>本文</p>"), "Pr_sma"), false);
  assert.equal(matchesKeyword(post("題名", "<p>本文</p>"), "%"), false);
  assert.equal(
    matchesKeyword(post("題名", "<p>達成率 100%</p>"), "100%"),
    true,
  );
});

test("全角の英数字でも検索できる", () => {
  assert.equal(
    matchesKeyword(post("Prisma", "<p>本文</p>"), "ｐｒｉｓｍａ"),
    true,
  );
});
