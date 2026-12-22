import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "code",
  "pre",
  "a",
  "img",
  "hr",
];

const ALLOWED_ATTR = ["href", "target", "rel", "src", "alt", "title"];

const SAFE_URI = /^(?:https?:|mailto:|\/(?!\/)|#)/i;
const SAFE_IMAGE_SRC = /^(?:https?:|\/(?!\/))/i;

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    const href = node.getAttribute("href") ?? "";
    if (/^https?:/i.test(href)) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    } else {
      node.removeAttribute("target");
      node.removeAttribute("rel");
    }
  }
  if (node.tagName === "IMG") {
    if (!SAFE_IMAGE_SRC.test(node.getAttribute("src") ?? "")) {
      node.remove();
      return;
    }
    node.setAttribute("loading", "lazy");
  }
});

export const sanitizePostHtml = (html: string): string =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: SAFE_URI,
  });

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

export const htmlToText = (html: string): string => {
  const spaced = html.replace(
    /<br\s*\/?>|<\/(?:p|h[1-6]|li|blockquote|pre)>/gi,
    " ",
  );
  const stripped = DOMPurify.sanitize(spaced, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
  return stripped
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();
};

export const isBlankHtml = (html: string): boolean => {
  const clean = sanitizePostHtml(html);
  return htmlToText(clean) === "" && !/<img\s/i.test(clean);
};

const HEADINGS_AND_CODE_BLOCKS = /<(h[1-6]|pre)\b[^>]*>[\s\S]*?<\/\1>/gi;

export const makeExcerpt = (html: string, maxLength = 110): string => {
  const text = htmlToText(html.replace(HEADINGS_AND_CODE_BLOCKS, " "));
  const chars = Array.from(text);
  return chars.length <= maxLength
    ? text
    : `${chars.slice(0, maxLength).join("").trimEnd()}…`;
};

const CHARS_PER_MINUTE = 500;

export const estimateReadingMinutes = (html: string): number =>
  Math.max(1, Math.ceil(htmlToText(html).length / CHARS_PER_MINUTE));
