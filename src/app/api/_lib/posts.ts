import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { isBlankHtml, makeExcerpt, sanitizePostHtml } from "@/app/_lib/html";
import {
  UNCATEGORIZED,
  type PostListQuery,
  type PostSort,
} from "@/app/_lib/postQuery";
import type { PostInput } from "@/app/_lib/schemas";
import type { PostDetail, PostLink, PostSummary } from "@/app/_types/Post";
import { HttpError } from "./http";
import { matchesKeyword } from "./search";

export const postSelect = {
  id: true,
  title: true,
  content: true,
  coverImageURL: true,
  createdAt: true,
  updatedAt: true,
  categories: {
    select: { category: { select: { id: true, name: true } } },
    orderBy: { category: { name: "asc" } },
  },
} satisfies Prisma.PostSelect;

type PostRow = Prisma.PostGetPayload<{ select: typeof postSelect }>;

const toShared = (row: PostRow) => ({
  id: row.id,
  title: row.title,
  coverImageURL: row.coverImageURL,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
  categories: row.categories.map(({ category }) => category),
});

export const toPostSummary = (row: PostRow): PostSummary => ({
  ...toShared(row),
  excerpt: makeExcerpt(row.content),
});

export const toPostDetail = (
  row: PostRow,
  newer: PostLink | null,
  older: PostLink | null,
): PostDetail => ({
  ...toShared(row),
  content: row.content,
  newer,
  older,
});

const categoryWhere = (categoryId: string): Prisma.PostWhereInput => {
  if (categoryId === UNCATEGORIZED) return { categories: { none: {} } };
  return categoryId ? { categories: { some: { categoryId } } } : {};
};

const ORDER_BY: Record<PostSort, Prisma.PostOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  oldest: [{ createdAt: "asc" }, { id: "asc" }],
  updated: [{ updatedAt: "desc" }, { id: "desc" }],
  title: [{ title: "asc" }, { id: "asc" }],
};

export const findPostPage = async (query: PostListQuery) => {
  const where = categoryWhere(query.categoryId);
  const orderBy = ORDER_BY[query.sort];
  const skip = (query.page - 1) * query.pageSize;

  if (!query.q) {
    const [rows, total] = await Promise.all([
      prisma.post.findMany({
        select: postSelect,
        where,
        orderBy,
        skip,
        take: query.pageSize,
      }),
      prisma.post.count({ where }),
    ]);
    return { rows, total };
  }

  const all = await prisma.post.findMany({
    select: postSelect,
    where,
    orderBy,
  });
  const matched = all.filter((row) => matchesKeyword(row, query.q));
  return {
    rows: matched.slice(skip, skip + query.pageSize),
    total: matched.length,
  };
};

export const toPostData = async (input: PostInput) => {
  const content = sanitizePostHtml(input.content);
  if (isBlankHtml(content)) {
    throw new HttpError(400, "入力内容を確認してください", {
      content: "本文を入力してください",
    });
  }

  if (input.categoryIds.length > 0) {
    const found = await prisma.category.count({
      where: { id: { in: input.categoryIds } },
    });
    if (found !== input.categoryIds.length) {
      throw new HttpError(400, "指定されたカテゴリの一部が存在しません", {
        categoryIds: "存在しないカテゴリが含まれています",
      });
    }
  }

  return {
    title: input.title,
    content,
    coverImageURL: input.coverImageURL,
    categoryLinks: input.categoryIds.map((categoryId) => ({ categoryId })),
  };
};
