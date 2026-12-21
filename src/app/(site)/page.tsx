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
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_196px] md:items-start">
      <PageTitle title={heading || undefined} />

      {/* メイン記事一覧カラム */}
      <main className="min-w-0">
        <section className="panel-box">
          <div className="panel-bar">
            <h1 className="min-w-0 truncate text-[13px] font-bold text-white">
              {isFiltered ? heading || "絞り込み結果" : "最新の記事"}
            </h1>
            <div className="flex shrink-0 items-center gap-2 text-[11px] font-normal tracking-normal">
              {posts.data && (
                <span className="tabular-nums">{posts.data.total} 件</span>
              )}
              {isFiltered && (
                <Link
                  href="/"
                  className="border border-white/70 px-1.5 py-px text-[10px] text-white hover:bg-white hover:text-ink"
                >
                  解除
                </Link>
              )}
            </div>
          </div>

          {!posts.data ? (
            posts.error ? (
              <div className="p-2.5">
                <StateMessage
                  tone="error"
                  title="記事を読み込めませんでした"
                  description={posts.error.message}
                >
                  <Button size="sm" onClick={() => posts.mutate()}>
                    再読み込み
                  </Button>
                </StateMessage>
              </div>
            ) : (
              <div className="p-2.5">
                <Loading />
              </div>
            )
          ) : posts.data.items.length === 0 ? (
            <div className="p-2.5">
              {posts.data.total > 0 ? (
                <StateMessage title="このページには記事がありません">
                  <LinkButton size="sm" href={hrefFor({ page: 1 })}>
                    最初のページへ
                  </LinkButton>
                </StateMessage>
              ) : isFiltered ? (
                <StateMessage title="条件に一致する記事はありません">
                  <LinkButton size="sm" href="/">
                    すべての記事を見る
                  </LinkButton>
                </StateMessage>
              ) : process.env.NEXT_PUBLIC_DEMO === "1" ? (
                <StateMessage title="まだ記事がありません" />
              ) : (
                <StateMessage
                  title="まだ記事がありません"
                  description="管理画面から最初の記事を公開できます。"
                >
                  <LinkButton
                    size="sm"
                    href="/admin/posts/new"
                    variant="primary"
                  >
                    記事を書く
                  </LinkButton>
                </StateMessage>
              )}
            </div>
          ) : (
            <div
              aria-busy={posts.isLoading}
              className={cn(
                "transition-opacity",
                posts.isLoading && "opacity-50",
              )}
            >
              <div>
                {posts.data.items.map((post, index) => (
                  <PostSummary
                    key={post.id}
                    post={post}
                    featured={index === 0 && query.page === 1 && !isFiltered}
                  />
                ))}
              </div>
              {posts.data.totalPages > 1 && (
                <div className="border-t border-ink bg-column/50 px-3 py-2">
                  <Pagination
                    page={query.page}
                    totalPages={posts.data.totalPages}
                    hrefFor={(page) => hrefFor({ page })}
                  />
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* 右サイド情報ボックス群 */}
      <aside className="space-y-3">
        <section className="panel-box">
          <h2 className="panel-bar">記事検索</h2>
          <div className="space-y-2 p-2">
            <SearchBox
              value={query.q}
              onSearch={(q) => update({ q })}
              label="記事を検索"
              placeholder="キーワード入力"
            />
            {categories.data && categories.data.length > 0 && (
              <select
                aria-label="カテゴリで絞り込む"
                value={query.categoryId}
                onChange={(e) => update({ categoryId: e.target.value })}
                className={cn(controlClass(), "h-7 text-xs md:hidden")}
              >
                <option value="">すべてのカテゴリ</option>
                {categories.data.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name} ({category.postCount})
                  </option>
                ))}
              </select>
            )}
          </div>
        </section>

        {categories.data && categories.data.length > 0 && (
          <nav aria-label="カテゴリ" className="panel-box hidden md:block">
            <h2 className="panel-bar">カテゴリ</h2>
            <ul className="divide-y divide-line/80 text-[12px]">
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
                        "flex items-center justify-between gap-2 px-2 py-1.5",
                        active
                          ? "bg-ink font-bold text-white"
                          : "font-bold text-ink hover:bg-wash-bright hover:text-accent-strong",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "text-[8px]",
                            active ? "text-white" : "text-ink",
                          )}
                        >
                          ■
                        </span>
                        <span className="truncate">{category.name}</span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 text-[11px] font-normal tabular-nums",
                          active ? "text-white" : "text-mute",
                        )}
                      >
                        ({category.postCount})
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <section className="panel-box">
          <h2 className="panel-bar">このブログについて</h2>
          <div className="space-y-2 p-2.5 text-[12px] leading-relaxed text-ink-soft">
            <p>{site.description}</p>
            <p className="border-t border-line pt-2 text-[11px]">
              <Link
                href="/about"
                className="font-bold text-ink hover:text-accent-strong hover:underline"
              >
                ▶ サイト概要・制作者情報
              </Link>
            </p>
          </div>
        </section>
      </aside>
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
