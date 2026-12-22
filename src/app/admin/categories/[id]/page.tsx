"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryForm from "@/app/_components/admin/CategoryForm";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import { useConfirm } from "@/app/_components/ui/ConfirmDialog";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import { useToast } from "@/app/_components/ui/Toast";
import PageTitle from "@/app/_components/ui/PageTitle";
import {
  useCategories,
  usePosts,
  useRevalidateBlogData,
} from "@/app/_hooks/useBlogData";
import { api, errorMessage } from "@/app/_lib/api";
import { formatDate } from "@/app/_lib/format";
import { decodeRouteParam } from "@/app/_lib/url";
import type { CategoryInput } from "@/app/_lib/schemas";
import type { Category, CategoryWithCount } from "@/app/_types/Category";

const BACK = { href: "/admin/categories", label: "カテゴリ一覧" };
const POSTS_SHOWN = 5;

type EditorProps = {
  category: CategoryWithCount;
  otherNames: string[];
  onDeleted: () => void;
};

const CategoryEditor: React.FC<EditorProps> = (props) => {
  const { category, otherNames, onDeleted } = props;
  const router = useRouter();
  const revalidate = useRevalidateBlogData();
  const confirm = useConfirm();
  const toast = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const posts = usePosts({ categoryId: category.id, pageSize: POSTS_SHOWN });

  const renameCategory = async (input: CategoryInput) => {
    const updated = await api.put<Category>(
      `/api/admin/categories/${encodeURIComponent(category.id)}`,
      input,
    );
    await revalidate();
    toast.success(`カテゴリ名を「${updated.name}」に変更しました`);
  };

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: `「${category.name}」を削除しますか？`,
      body:
        category.postCount > 0
          ? `${category.postCount} 件の投稿からこのカテゴリが外れます。投稿そのものは削除されません。`
          : "このカテゴリを使っている投稿はありません。",
      confirmLabel: "削除する",
    });
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.delete(
        `/api/admin/categories/${encodeURIComponent(category.id)}`,
      );
      onDeleted();
      router.replace("/admin/categories");
      await revalidate();
      toast.success(`「${category.name}」を削除しました`);
    } catch (error) {
      toast.error(errorMessage(error));
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminPageHeader title="カテゴリを編集" back={BACK}>
        <Button
          variant="dangerGhost"
          loading={isDeleting}
          onClick={handleDelete}
        >
          削除
        </Button>
      </AdminPageHeader>
      <CategoryForm
        defaultName={category.name}
        takenNames={otherNames}
        submitLabel="名前を変更"
        onSubmit={renameCategory}
      />

      <section aria-labelledby="posts-heading" className="mt-10">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="posts-heading" className="text-sm font-medium text-mute">
            このカテゴリの投稿
            <span className="ml-2 font-mono">{category.postCount}</span>
          </h2>
          {category.postCount > POSTS_SHOWN && (
            <Link
              href={`/admin/posts?categoryId=${encodeURIComponent(category.id)}`}
              className="text-sm text-accent underline underline-offset-2"
            >
              すべて表示
            </Link>
          )}
        </div>
        {category.postCount === 0 ? (
          <p className="mt-2 text-sm text-mute">
            このカテゴリを使っている投稿はありません。
          </p>
        ) : !posts.data && posts.error ? (
          <StateMessage tone="error" title="投稿を読み込めませんでした">
            <Button onClick={() => posts.mutate()}>再読み込み</Button>
          </StateMessage>
        ) : !posts.data ? (
          <Loading />
        ) : (
          <ul className="mt-2 divide-y divide-line border border-ink bg-surface">
            {posts.data.items.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/admin/posts/${encodeURIComponent(post.id)}`}
                  className="flex items-baseline justify-between gap-4 px-4 py-3 hover:text-accent"
                >
                  <span className="min-w-0 font-medium">{post.title}</span>
                  <span className="shrink-0 font-mono text-sm text-mute">
                    {formatDate(post.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

const Page: React.FC = () => {
  const { id: rawId } = useParams<{ id: string }>();
  const id = decodeRouteParam(rawId);
  const categories = useCategories();
  const [isLeaving, setIsLeaving] = useState(false);
  const category = categories.data?.find((item) => item.id === id);
  const notFound = !isLeaving && !!categories.data && !category;

  return (
    <main>
      <PageTitle
        title={
          notFound ? "カテゴリが見つかりません - 管理" : "カテゴリを編集 - 管理"
        }
      />
      {category && categories.data ? (
        <CategoryEditor
          key={category.id}
          category={category}
          otherNames={categories.data
            .filter((item) => item.id !== id)
            .map((item) => item.name)}
          onDeleted={() => setIsLeaving(true)}
        />
      ) : (
        <>
          <AdminPageHeader
            title={notFound ? "カテゴリが見つかりません" : "カテゴリを編集"}
            back={BACK}
          />
          {notFound ? (
            <StateMessage
              title="このカテゴリは存在しません"
              description="すでに削除されたか、URLが間違っている可能性があります。"
            >
              <LinkButton href="/admin/categories">カテゴリ一覧へ</LinkButton>
            </StateMessage>
          ) : categories.error ? (
            <StateMessage
              tone="error"
              title="カテゴリを読み込めませんでした"
              description={categories.error.message}
            >
              <Button onClick={() => categories.mutate()}>再読み込み</Button>
            </StateMessage>
          ) : (
            <Loading />
          )}
        </>
      )}
    </main>
  );
};

export default Page;
