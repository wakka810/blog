import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decodeRouteParam,
  isCoverImage,
  isImageLocation,
  isStorageKey,
} from "./url";

test("decodeRouteParam は URL エンコードされた日本語や空白をデコードする", () => {
  assert.equal(decodeRouteParam("Web%20API"), "Web API");
  assert.equal(
    decodeRouteParam("%E3%82%BB%E3%82%AD%E3%83%A5%E3%83%AA%E3%83%86%E3%82%A3"),
    "セキュリティ",
  );
  assert.equal(decodeRouteParam("Prisma"), "Prisma");
});

test("decodeRouteParam は不正なパーセント文字列でも例外を投げない", () => {
  assert.equal(decodeRouteParam("%E0%A4%A"), "%E0%A4%A");
  assert.equal(decodeRouteParam("100%"), "100%");
});

test("isImageLocation / isStorageKey / isCoverImage の判定", () => {
  assert.equal(isImageLocation("/covers/about.svg"), true);
  assert.equal(isImageLocation("https://example.com/a.png"), true);
  assert.equal(isImageLocation("//example.com/a.png"), false);
  assert.equal(isImageLocation("javascript:alert(1)"), false);

  const validKey = `private/${"a".repeat(64)}`;
  assert.equal(isStorageKey(validKey), true);
  assert.equal(isStorageKey("private/short"), false);
  assert.equal(isCoverImage(validKey), true);
  assert.equal(isCoverImage("/covers/about.svg"), true);
});
