import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildPostListSearch,
  parsePostListQuery,
  type PostListQuery,
} from "@/app/_lib/postQuery";

export const usePostListUrl = (defaults: Partial<PostListQuery>) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return useMemo(() => {
    const query = parsePostListQuery(searchParams, defaults);
    const hrefFor = (patch: Partial<PostListQuery>) =>
      pathname + buildPostListSearch({ ...query, page: 1, ...patch }, defaults);
    const update = (patch: Partial<PostListQuery>) =>
      router.replace(hrefFor(patch), { scroll: false });
    return { query, hrefFor, update };
  }, [router, pathname, searchParams, defaults]);
};
