import { useCallback } from "react";
import useSWR, { useSWRConfig } from "swr";
import { fetchPaged, type ApiError, type Paged } from "@/app/_lib/api";
import { buildPostListSearch, type PostListQuery } from "@/app/_lib/postQuery";
import type { CategoryWithCount } from "@/app/_types/Category";
import type { PostDetail, PostSummary } from "@/app/_types/Post";

export const usePosts = (query: Partial<PostListQuery>) =>
  useSWR<Paged<PostSummary>, ApiError>(
    `/api/posts${buildPostListSearch(query)}`,
    fetchPaged,
    { keepPreviousData: true },
  );

export const usePost = (id: string) =>
  useSWR<PostDetail, ApiError>(`/api/posts/${encodeURIComponent(id)}`);

export const useCategories = () =>
  useSWR<CategoryWithCount[], ApiError>("/api/categories");

export const useRevalidateBlogData = () => {
  const { mutate } = useSWRConfig();
  return useCallback(
    () => mutate((key) => typeof key === "string" && key.startsWith("/api/")),
    [mutate],
  );
};
