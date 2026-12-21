import assert from "node:assert/strict";
import { test } from "node:test";
import {
  loginErrorMessage,
  loginInputSchema,
  loginPath,
  safeNextPath,
} from "./auth";

test("メールアドレスの前後の空白を取り除き、パスワードはそのまま通す", () => {
  const result = loginInputSchema.parse({
    email: " admin@example.com ",
    password: " pass word ",
  });
  assert.deepEqual(result, {
    email: "admin@example.com",
    password: " pass word ",
  });
});

test("メールアドレスの形式でない入力と空のパスワードを報告する", () => {
  for (const email of ["", "admin", "admin@example", "a b@example.com"]) {
    assert.equal(
      loginInputSchema.safeParse({ email, password: "x" }).success,
      false,
      email,
    );
  }
  assert.equal(
    loginInputSchema.safeParse({ email: "a@example.com", password: "" })
      .success,
    false,
  );
});

test("ログイン後の移動先は管理画面内のパスだけを受け付ける", () => {
  assert.equal(safeNextPath("/admin/posts/new"), "/admin/posts/new");
  assert.equal(safeNextPath("/admin/posts?q=a"), "/admin/posts?q=a");
  for (const next of [
    null,
    "",
    "/",
    "/administrator",
    "//example.com/admin",
    "https://example.com/admin",
    "/admin\\example.com",
  ]) {
    assert.equal(safeNextPath(next), "/admin", String(next));
  }
});

test("ログインページへのパスに、戻り先を付ける", () => {
  assert.equal(loginPath(), "/login");
  assert.equal(loginPath("/admin"), "/login");
  assert.equal(loginPath("/posts/1"), "/login");
  assert.equal(
    loginPath("/admin/posts?q=a&page=2"),
    "/login?next=%2Fadmin%2Fposts%3Fq%3Da%26page%3D2",
  );
  assert.equal(
    loginPath("/admin/posts/new"),
    "/login?next=%2Fadmin%2Fposts%2Fnew",
  );
});

test("認証エラーを日本語のメッセージにする", () => {
  assert.match(
    loginErrorMessage({ code: "invalid_credentials", status: 400 }),
    /パスワードが違います/,
  );
  assert.match(
    loginErrorMessage({ code: "unexpected_failure", status: 500 }),
    /unexpected_failure/,
  );
  assert.match(loginErrorMessage({ status: 0 }), /接続できませんでした/);
});
