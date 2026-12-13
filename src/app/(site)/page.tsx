"use client";
import { Suspense } from "react";
import Link from "next/link";
import { cn } from "cn";
import PostSummary from "@/app/_components/PostSummary";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import { controlClass } from "@/app/_components/ui/Field";
import PageTitle from "@/app/_components/ui/PageTitle";
import Pagination from "@/app/_components/ui/Pagination";
import SearchBox from "@/app/_components/ui/SearchBox";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import { useCategories, usePosts } from "@/app/_hooks/useBlogData";
import { usePostListUrl } from "@/app/_hooks/usePostListUrl";
import { site } from "@/app/_lib/site";

const LIST_DEFAULTS = { pageSize: 8 };

const PostList: React.FC = () => {
  const { query, hrefFor, update } = usePostListUrl(LIST_DEFAULTS);
  const posts = usePosts(query);
  const categories = useCategories();

  const activeCategory = categories.data?.find(
    (category) => category.id === query.categoryId,
  );
  const isFiltered = query.q !== "" || query.categoryId !== "";
  const heading = [
    query.q && `「${query.q}」`,
    activeCategory && `カテゴリ: ${activeCategory.name}`,
  ]
    .filter(Boolean)
    .join(" / ");

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_14rem]">
      <PageTitle title={heading || undefined} />

      <aside className="flex gap-2 max-sm:text-sm lg:order-2 lg:block lg:space-y-6">
        <SearchBox
          value={query.q}
          onSearch={(q) => update({ q })}
          label="記事を検索"
          placeholder="記事を検索"
          className="min-w-0 flex-1"
        />
        {categories.data && categories.data.length > 0 && (
          <>
            <select
              aria-label="カテゴリで絞り込む"
              value={query.categoryId}
              onChange={(e) => update({ categoryId: e.target.value })}
              className={cn(
                controlClass(),
                "h-10 w-auto max-w-[50%] lg:hidden",
              )}
            >
              <option value="">全カテゴリ</option>
              {categories.data.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.postCount})
                </option>
              ))}
            </select>
            <nav aria-label="カテゴリ" className="hidden lg:block">
              <h2 className="text-xs font-medium tracking-wider text-mute">
                カテゴリ
              </h2>
              <ul className="mt-2 text-sm">
                {categories.data.map((category) => {
                  const active = category.id === query.categoryId;
                  return (
                    <li key={category.id}>
                      <Link
                        href={hrefFor({
                          categoryId: active ? "" : category.id,
                        })}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "-mx-2 flex items-baseline justify-between gap-3 rounded px-2 py-1.5",
                          active
                            ? "bg-accent-wash font-medium text-accent-strong"
                            : "text-ink-soft hover:bg-wash hover:text-ink",
                        )}
                      >
                        <span className="min-w-0 truncate">
                          {category.name}
                        </span>
                        <span className="font-mono text-xs text-mute">
                          {category.postCount}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}
      </aside>

      <main className="min-w-0">
        {isFiltered ? (
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-4">
            <h1 className="text-xl font-bold">{heading || "絞り込み結果"}</h1>
            <div className="flex items-baseline gap-4 text-sm">
              {posts.data && (
                <span className="font-mono text-mute">
                  {posts.data.total} 件
                </span>
              )}
              <Link
                href="/"
                className="text-accent underline underline-offset-2"
              >
                絞り込みを解除
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="sr-only">記事一覧</h1>
            <p className="mb-8 text-sm text-balance [word-break:auto-phrase] text-ink-soft">
              {site.tagline}
            </p>
          </>
        )}

        {!posts.data ? (
          posts.error ? (
            <StateMessage
              tone="error"
              title="記事を読み込めませんでした"
              description={posts.error.message}
            >
              <Button onClick={() => posts.mutate()}>再読み込み</Button>
            </StateMessage>
          ) : (
            <Loading />
          )
        ) : posts.data.items.length === 0 ? (
          posts.data.total > 0 ? (
            <StateMessage title="このページには記事がありません">
              <LinkButton href={hrefFor({ page: 1 })}>
                最初のページへ
              </LinkButton>
            </StateMessage>
          ) : isFiltered ? (
            <StateMessage title="条件に一致する記事はありません" />
          ) : process.env.NEXT_PUBLIC_DEMO === "1" ? (
            <StateMessage title="まだ記事がありません" />
          ) : (
            <StateMessage
              title="まだ記事がありません"
              description="管理画面から最初の記事を公開できます。"
            >
              <LinkButton href="/admin/posts/new" variant="primary">
                記事を書く
              </LinkButton>
            </StateMessage>
          )
        ) : (
          <div
            aria-busy={posts.isLoading}
            className={cn(
              "transition-opacity",
              posts.isLoading && "opacity-50",
            )}
          >
            {posts.data.items.map((post, index) => (
              <PostSummary
                key={post.id}
                post={post}
                featured={index === 0 && query.page === 1 && !isFiltered}
              />
            ))}
            <div className="mt-8">
              <Pagination
                page={query.page}
                totalPages={posts.data.totalPages}
                hrefFor={(page) => hrefFor({ page })}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const Page: React.FC = () => {
  return (
    <Suspense
      fallback={
        <>
          <PageTitle />
          <Loading />
        </>
      }
    >
      <PostList />
    </Suspense>
  );
};

export default Page;
