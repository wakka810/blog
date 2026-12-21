import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPostListSearch, parsePostListQuery } from "./postQuery";

test("パラメータが無ければ既定値になる", () => {
  assert.deepEqual(parsePostListQuery(new URLSearchParams()), {
    q: "",
    categoryId: "",
    sort: "newest",
    page: 1,
    pageSize: 10,
  });
});

test("不正な値は既定値に戻し、pageSize は上限で頭打ちにする", () => {
  const query = parsePostListQuery(
    new URLSearchParams("sort=random&page=-3&pageSize=9999&q=%20prisma%20"),
  );
  assert.equal(query.sort, "newest");
  assert.equal(query.page, 1);
  assert.equal(query.pageSize, 50);
  assert.equal(query.q, "prisma");
});

test("呼び出し側の既定値を上書きできる", () => {
  const query = parsePostListQuery(new URLSearchParams(), {
    pageSize: 20,
    sort: "updated",
  });
  assert.equal(query.pageSize, 20);
  assert.equal(query.sort, "updated");
});

test("既定値と同じ項目はクエリ文字列に出さない", () => {
  assert.equal(
    buildPostListSearch({ q: "", sort: "newest", page: 1, pageSize: 10 }),
    "",
  );
  assert.equal(
    buildPostListSearch({
      q: "zod",
      categoryId: "none",
      sort: "title",
      page: 2,
    }),
    "?q=zod&categoryId=none&sort=title&page=2",
  );
});

test("parse と build は往復できる", () => {
  const search = "?q=swr&categoryId=abc&sort=updated&page=3&pageSize=20";
  const query = parsePostListQuery(new URLSearchParams(search));
  assert.equal(buildPostListSearch(query), search);
});
