import assert from "node:assert/strict";
import { test } from "node:test";
import {
  estimateReadingMinutes,
  htmlToText,
  isBlankHtml,
  makeExcerpt,
  sanitizePostHtml,
} from "./html";

test("許可したタグは残し、script とイベント属性は取り除く", () => {
  const dirty =
    '<h2>見出し</h2><p onclick="alert(1)">本文<script>alert(1)</script></p><img src="x" onerror="alert(1)">';
  const clean = sanitizePostHtml(dirty);
  assert.equal(clean.includes("<h2>見出し</h2>"), true);
  assert.equal(clean.includes("script"), false);
  assert.equal(clean.includes("onclick"), false);
  assert.equal(clean.includes("onerror"), false);
});

test("javascript: のリンクは href を落とす", () => {
  const clean = sanitizePostHtml('<a href="javascript:alert(1)">a</a>');
  assert.equal(clean, "<a>a</a>");
});

test("data: や src の無い画像は要素ごと取り除く", () => {
  const clean = sanitizePostHtml(
    '<p>前</p><img src="data:image/png;base64,AAAA" alt="x"><img alt="y"><p>後</p>',
  );
  assert.equal(clean, "<p>前</p><p>後</p>");
});

test("外部リンクには target と rel を強制する", () => {
  const clean = sanitizePostHtml(
    '<a href="https://example.com" rel="opener">外部</a>',
  );
  assert.match(clean, /target="_blank"/);
  assert.match(clean, /rel="noopener noreferrer"/);
});

test("サイト内リンクには target を付けない", () => {
  const clean = sanitizePostHtml('<a href="/about" target="_blank">About</a>');
  assert.equal(clean.includes("target"), false);
  assert.match(clean, /href="\/about"/);
});

test("画像は遅延読み込みにする", () => {
  const clean = sanitizePostHtml(
    '<img src="https://example.com/a.png" alt="図">',
  );
  assert.match(clean, /loading="lazy"/);
  assert.match(clean, /alt="図"/);
});

test("<br/> 区切りの本文はそのまま通る", () => {
  assert.equal(
    sanitizePostHtml("投稿1の本文。<br/>投稿1の本文。"),
    "投稿1の本文。<br>投稿1の本文。",
  );
});

test("htmlToText はブロックの境目に空白を入れ、実体参照を戻す", () => {
  assert.equal(htmlToText("<p>A &amp; B</p><p>C&lt;D</p>"), "A & B C<D");
  assert.equal(htmlToText("一行目<br/>二行目"), "一行目 二行目");
});

test("isBlankHtml は空の段落を空とみなし、画像だけの本文は空とみなさない", () => {
  assert.equal(isBlankHtml("<p></p>"), true);
  assert.equal(isBlankHtml("<p>  </p><p><br></p>"), true);
  assert.equal(isBlankHtml('<img src="javascript:alert(1)" alt="">'), true);
  assert.equal(isBlankHtml('<img src="data:image/png;base64,AAAA">'), true);
  assert.equal(isBlankHtml('<img src="/covers/a.svg" alt="">'), false);
  assert.equal(isBlankHtml("<p>本文</p>"), false);
});

test("makeExcerpt は指定文字数で切って三点リーダを付ける", () => {
  assert.equal(makeExcerpt("<p>あいうえお</p>", 10), "あいうえお");
  assert.equal(makeExcerpt("<p>あいうえおかきくけこ</p>", 5), "あいうえお…");
  assert.equal(makeExcerpt("<p>🚀🎉✨🔥💡</p>", 3), "🚀🎉✨…");
});

test("makeExcerpt は見出しとコードブロックを抜粋に含めない", () => {
  const html =
    "<p>導入です。</p><h2>見出し</h2><pre><code>const a = 1;</code></pre><p>続きです。</p>";
  assert.equal(makeExcerpt(html), "導入です。 続きです。");
});

test("estimateReadingMinutes は最低1分", () => {
  assert.equal(estimateReadingMinutes("<p>短い</p>"), 1);
  assert.equal(estimateReadingMinutes(`<p>${"あ".repeat(1200)}</p>`), 3);
});
