"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import { useConfirm } from "@/app/_components/ui/ConfirmDialog";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import { useToast } from "@/app/_components/ui/Toast";
import PageTitle from "@/app/_components/ui/PageTitle";
import { useCategories, useRevalidateBlogData } from "@/app/_hooks/useBlogData";
import { api, errorMessage } from "@/app/_lib/api";
import { formatDate } from "@/app/_lib/format";
import type { CategoryWithCount } from "@/app/_types/Category";

const rowActionClass =
  "inline-flex min-h-8 items-center whitespace-nowrap underline-offset-2 hover:underline";

const Page: React.FC = () => {
  const categories = useCategories();
  const revalidate = useRevalidateBlogData();
  const confirm = useConfirm();
  const toast = useToast();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (category: CategoryWithCount) => {
    const confirmed = await confirm({
      title: `「${category.name}」を削除しますか？`,
      body:
        category.postCount > 0
          ? `${category.postCount} 件の投稿からこのカテゴリが外れます。投稿そのものは削除されません。`
          : "このカテゴリを使っている投稿はありません。",
      confirmLabel: "削除する",
    });
    if (!confirmed) return;

    setDeletingId(category.id);
    try {
      await api.delete(
        `/api/admin/categories/${encodeURIComponent(category.id)}`,
      );
      await revalidate();
      toast.success(`「${category.name}」を削除しました`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main>
      <PageTitle title="カテゴリ - 管理" />
      <AdminPageHeader title="カテゴリ">
        <LinkButton href="/admin/categories/new" variant="primary">
          カテゴリを追加
        </LinkButton>
      </AdminPageHeader>

      {!categories.data ? (
        categories.error ? (
          <StateMessage
            tone="error"
            title="カテゴリを読み込めませんでした"
            description={categories.error.message}
          >
            <Button onClick={() => categories.mutate()}>再読み込み</Button>
          </StateMessage>
        ) : (
          <Loading />
        )
      ) : categories.data.length === 0 ? (
        <StateMessage
          title="まだカテゴリがありません"
          description="カテゴリを作ると投稿を分類して絞り込めるようになります。"
        >
          <LinkButton href="/admin/categories/new" variant="primary">
            カテゴリを追加
          </LinkButton>
        </StateMessage>
      ) : (
        <>
          <p className="font-mono text-sm text-mute">
            {categories.data.length} 件
          </p>
          <div className="mt-2 overflow-hidden border border-ink bg-surface">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-ink bg-ink text-xs text-white">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    名前
                  </th>
                  <th
                    scope="col"
                    className="w-20 px-4 py-2.5 text-right font-medium"
                  >
                    投稿数
                  </th>
                  <th
                    scope="col"
                    className="hidden w-32 px-4 py-2.5 font-medium sm:table-cell"
                  >
                    作成日
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.data.map((category) => (
                  <tr
                    key={category.id}
                    className={cn(
                      "border-b border-line align-top last:border-0",
                      deletingId === category.id && "opacity-50",
                    )}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/categories/${encodeURIComponent(category.id)}`}
                        className="font-bold text-ink hover:text-accent-strong hover:underline"
                      >
                        {category.name}
                      </Link>
                      <div className="flex flex-wrap gap-x-4 text-xs">
                        <Link
                          href={`/admin/categories/${encodeURIComponent(category.id)}`}
                          aria-label={`「${category.name}」を編集`}
                          className={cn(rowActionClass, "text-accent")}
                        >
                          編集
                        </Link>
                        <Link
                          href={`/?categoryId=${encodeURIComponent(category.id)}`}
                          aria-label={`「${category.name}」の記事を表示`}
                          className={cn(rowActionClass, "text-ink-soft")}
                        >
                          表示
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId !== null}
                          aria-label={`「${category.name}」を削除`}
                          className={cn(rowActionClass, "text-danger")}
                          onClick={() => handleDelete(category)}
                        >
                          削除
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm">
                      {category.postCount > 0 ? (
                        <Link
                          href={`/admin/posts?categoryId=${encodeURIComponent(category.id)}`}
                          className="text-accent underline-offset-2 hover:underline"
                        >
                          {category.postCount}
                        </Link>
                      ) : (
                        <span className="text-mute">0</span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 font-mono text-sm text-mute sm:table-cell">
                      {formatDate(category.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
};

export default Page;
