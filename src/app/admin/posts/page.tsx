"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import PostTable from "@/app/_components/admin/PostTable";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import { useConfirm } from "@/app/_components/ui/ConfirmDialog";
import { controlClass } from "@/app/_components/ui/Field";
import Pagination from "@/app/_components/ui/Pagination";
import SearchBox from "@/app/_components/ui/SearchBox";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import { useToast } from "@/app/_components/ui/Toast";
import PageTitle from "@/app/_components/ui/PageTitle";
import {
  useCategories,
  usePosts,
  useRevalidateBlogData,
} from "@/app/_hooks/useBlogData";
import { usePostListUrl } from "@/app/_hooks/usePostListUrl";
import { api } from "@/app/_lib/api";
import { UNCATEGORIZED, type PostSort } from "@/app/_lib/postQuery";
import type { PostSummary } from "@/app/_types/Post";

const LIST_DEFAULTS = { pageSize: 20 };

const SORT_LABELS: Record<PostSort, string> = {
  newest: "公開日が新しい順",
  oldest: "公開日が古い順",
  updated: "更新が新しい順",
  title: "タイトル順",
};

const PostList: React.FC = () => {
  const { query, hrefFor, update } = usePostListUrl(LIST_DEFAULTS);
  const posts = usePosts(query);
  const categories = useCategories();
  const revalidate = useRevalidateBlogData();
  const confirm = useConfirm();
  const toast = useToast();
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const items = posts.data?.items ?? [];
  const selected = items.filter((post) => selectedIds.has(post.id));
  const isFiltered = query.q !== "" || query.categoryId !== "";

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (!next.delete(id)) next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () =>
    setSelectedIds(
      selected.length === items.length
        ? new Set()
        : new Set(items.map((post) => post.id)),
    );

  const deletePosts = async (targets: PostSummary[]) => {
    const single = targets.length === 1;
    const confirmed = await confirm({
      title: single
        ? "この投稿を削除しますか？"
        : `${targets.length} 件の投稿を削除しますか？`,
      body: single
        ? `「${targets[0].title}」を削除します。この操作は取り消せません。`
        : "選択した投稿をすべて削除します。この操作は取り消せません。",
      confirmLabel: "削除する",
    });
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const results = await Promise.allSettled(
        targets.map((post) =>
          api.delete(`/api/admin/posts/${encodeURIComponent(post.id)}`),
        ),
      );
      const failed = results.filter((r) => r.status === "rejected").length;
      const deleted = targets.length - failed;

      if (deleted === items.length && query.page > 1) {
        update({ page: query.page - 1 });
      }
      await revalidate();
      setSelectedIds(new Set());

      if (failed > 0) {
        toast.error(`${failed} 件の投稿を削除できませんでした`);
      } else if (single) {
        toast.success(`「${targets[0].title}」を削除しました`);
      } else {
        toast.success(`${deleted} 件の投稿を削除しました`);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <SearchBox
          value={query.q}
          onSearch={(q) => update({ q })}
          label="投稿を検索"
          placeholder="タイトルと本文から検索"
          size="md"
        />
        <div className="grid gap-2 max-sm:text-sm min-[24rem]:grid-cols-2 sm:contents">
          <select
            aria-label="カテゴリで絞り込む"
            value={query.categoryId}
            onChange={(e) => update({ categoryId: e.target.value })}
            className={cn(controlClass(), "h-8 text-xs sm:w-44")}
          >
            <option value="">全カテゴリ</option>
            <option value={UNCATEGORIZED}>カテゴリ未設定</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            aria-label="並び順"
            value={query.sort}
            onChange={(e) => update({ sort: e.target.value as PostSort })}
            className={cn(controlClass(), "h-8 text-xs sm:w-44")}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        {selected.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{selected.length} 件を選択中</span>
            <Button
              size="sm"
              variant="danger"
              loading={isDeleting}
              onClick={() => deletePosts(selected)}
            >
              削除
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds(new Set())}
            >
              選択を解除
            </Button>
          </div>
        ) : (
          <p className="font-mono text-mute">
            {posts.data && `${posts.data.total} 件`}
          </p>
        )}
        {isFiltered && (
          <Link
            href="/admin/posts"
            className="text-accent underline underline-offset-2"
          >
            絞り込みを解除
          </Link>
        )}
      </div>

      <div className="mt-2">
        {!posts.data ? (
          posts.error ? (
            <StateMessage
              tone="error"
              title="投稿を読み込めませんでした"
              description={posts.error.message}
            >
              <Button onClick={() => posts.mutate()}>再読み込み</Button>
            </StateMessage>
          ) : (
            <Loading />
          )
        ) : items.length === 0 ? (
          posts.data.total > 0 ? (
            <StateMessage title="このページには投稿がありません">
              <LinkButton href={hrefFor({ page: 1 })}>
                最初のページへ
              </LinkButton>
            </StateMessage>
          ) : isFiltered ? (
            <StateMessage title="条件に一致する投稿はありません" />
          ) : (
            <StateMessage
              title="まだ投稿がありません"
              description="最初の記事を書いて公開しましょう。"
            >
              <LinkButton href="/admin/posts/new" variant="primary">
                新規投稿
              </LinkButton>
            </StateMessage>
          )
        ) : (
          <div
            aria-busy={posts.isLoading || isDeleting}
            className={cn(
              "overflow-hidden border border-ink bg-surface transition-opacity",
              (posts.isLoading || isDeleting) && "opacity-50",
            )}
          >
            <PostTable
              posts={items}
              selectedIds={selectedIds}
              activeCategoryId={query.categoryId}
              categoryHref={(categoryId) => hrefFor({ categoryId })}
              onToggle={toggle}
              onToggleAll={toggleAll}
              onDelete={(post) => deletePosts([post])}
            />
          </div>
        )}
      </div>

      {posts.data && (
        <div className="mt-6">
          <Pagination
            page={query.page}
            totalPages={posts.data.totalPages}
            hrefFor={(page) => hrefFor({ page })}
          />
        </div>
      )}
    </>
  );
};

const Page: React.FC = () => {
  return (
    <main>
      <PageTitle title="投稿 - 管理" />
      <AdminPageHeader title="投稿">
        <LinkButton href="/admin/posts/new" variant="primary">
          新規投稿
        </LinkButton>
      </AdminPageHeader>
      <Suspense fallback={<Loading />}>
        <PostList />
      </Suspense>
    </main>
  );
};

export default Page;
