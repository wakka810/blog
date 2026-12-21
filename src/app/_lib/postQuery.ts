const POST_SORTS = ["newest", "oldest", "updated", "title"] as const;
export type PostSort = (typeof POST_SORTS)[number];

export const UNCATEGORIZED = "none";
const PAGE_SIZE_MAX = 50;

export type PostListQuery = {
  q: string;
  categoryId: string;
  sort: PostSort;
  page: number;
  pageSize: number;
};

const DEFAULT_POST_QUERY: PostListQuery = {
  q: "",
  categoryId: "",
  sort: "newest",
  page: 1,
  pageSize: 10,
};

type Params = { get(name: string): string | null };

const toInt = (value: string | null, fallback: number, max: number): number => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const parsePostListQuery = (
  params: Params,
  defaults: Partial<PostListQuery> = {},
): PostListQuery => {
  const base = { ...DEFAULT_POST_QUERY, ...defaults };
  const sort = params.get("sort") as PostSort | null;
  return {
    q: (params.get("q") ?? "").trim().slice(0, 100),
    categoryId: params.get("categoryId") ?? "",
    sort: sort && POST_SORTS.includes(sort) ? sort : base.sort,
    page: toInt(params.get("page"), 1, Number.MAX_SAFE_INTEGER),
    pageSize: toInt(params.get("pageSize"), base.pageSize, PAGE_SIZE_MAX),
  };
};

export const buildPostListSearch = (
  query: Partial<PostListQuery>,
  defaults: Partial<PostListQuery> = {},
): string => {
  const base = { ...DEFAULT_POST_QUERY, ...defaults };
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.categoryId) params.set("categoryId", query.categoryId);
  if (query.sort && query.sort !== base.sort) params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.pageSize && query.pageSize !== base.pageSize) {
    params.set("pageSize", String(query.pageSize));
  }
  const search = params.toString();
  return search ? `?${search}` : "";
};
