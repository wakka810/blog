"use client";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryForm from "@/app/_components/admin/CategoryForm";
import CategoryChip from "@/app/_components/ui/CategoryChip";
import { Loading } from "@/app/_components/ui/StateMessage";
import { useToast } from "@/app/_components/ui/Toast";
import PageTitle from "@/app/_components/ui/PageTitle";
import { useCategories, useRevalidateBlogData } from "@/app/_hooks/useBlogData";
import { api } from "@/app/_lib/api";
import type { CategoryInput } from "@/app/_lib/schemas";
import type { Category } from "@/app/_types/Category";

const Page: React.FC = () => {
  const categories = useCategories();
  const revalidate = useRevalidateBlogData();
  const toast = useToast();

  const createCategory = async (input: CategoryInput) => {
    const created = await api.post<Category>("/api/admin/categories", input);
    await revalidate();
    toast.success(`「${created.name}」を追加しました`);
  };

  return (
    <main>
      <PageTitle title="カテゴリを追加 - 管理" />
      <AdminPageHeader
        title="カテゴリを追加"
        back={{ href: "/admin/categories", label: "カテゴリ一覧" }}
      />

      <CategoryForm
        takenNames={categories.data?.map((category) => category.name) ?? []}
        submitLabel="追加する"
        onSubmit={createCategory}
        resetOnSuccess
      />

      <section aria-labelledby="existing-heading" className="mt-10">
        <h2 id="existing-heading" className="text-sm font-medium text-mute">
          作成済みのカテゴリ
        </h2>
        <div className="mt-2">
          {!categories.data ? (
            categories.error ? (
              <p role="alert" className="text-sm text-danger">
                {categories.error.message}
              </p>
            ) : (
              <Loading />
            )
          ) : categories.data.length === 0 ? (
            <p className="text-sm text-mute">まだカテゴリがありません。</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {categories.data.map((category) => (
                <li key={category.id}>
                  <CategoryChip
                    name={category.name}
                    href={`/admin/categories/${encodeURIComponent(category.id)}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
};

export default Page;
