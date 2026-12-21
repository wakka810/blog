import { htmlToText } from "@/app/_lib/html";

const normalize = (text: string) => text.normalize("NFKC").toLowerCase();

export const matchesKeyword = (
  post: { title: string; content: string },
  keyword: string,
): boolean => {
  const needle = normalize(keyword);
  return [post.title, htmlToText(post.content)].some((text) =>
    normalize(text).includes(needle),
  );
};
