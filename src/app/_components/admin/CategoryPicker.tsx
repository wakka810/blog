"use client";
import { useState } from "react";
import { cn } from "cn";
import Button from "@/app/_components/ui/Button";
import { controlClass } from "@/app/_components/ui/Field";
import { Loading } from "@/app/_components/ui/StateMessage";
import { useCategories, useRevalidateBlogData } from "@/app/_hooks/useBlogData";
import { api, errorMessage } from "@/app/_lib/api";
import { categoryInputSchema } from "@/app/_lib/schemas";
import type { Category } from "@/app/_types/Category";

type Props = {
  value: string[];
  onChange: (categoryIds: string[]) => void;
};

const CategoryPicker: React.FC<Props> = (props) => {
  const { value, onChange } = props;
  const categories = useCategories();
  const revalidate = useRevalidateBlogData();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const toggle = (id: string) =>
    onChange(
      value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
    );

  const addCategory = async () => {
    if (isAdding) return;
    const parsed = categoryInputSchema.safeParse({ name: newName });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setIsAdding(true);
    try {
      const created = await api.post<Category>(
        "/api/admin/categories",
        parsed.data,
      );
      await revalidate();
      onChange([...value, created.id]);
      setNewName("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-3">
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
        <ul className="-mx-1 max-h-56 space-y-0.5 overflow-y-auto px-1">
          {categories.data.map((category) => (
            <li key={category.id}>
              <label className="flex items-center gap-2 px-1 py-1 text-sm hover:bg-wash-bright">
                <input
                  type="checkbox"
                  checked={value.includes(category.id)}
                  onChange={() => toggle(category.id)}
                  className="size-4 accent-accent"
                />
                <span className="min-w-0 truncate">{category.name}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-line pt-3">
        <div className="flex gap-2">
          <input
            aria-label="新しいカテゴリの名前"
            aria-invalid={error !== ""}
            placeholder="新しいカテゴリ"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                addCategory();
              }
            }}
            className={cn(controlClass(error !== ""), "h-9 min-w-0 text-sm")}
          />
          <Button
            size="sm"
            className="h-9"
            loading={isAdding}
            disabled={newName.trim() === ""}
            onClick={addCategory}
          >
            追加
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-1.5 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default CategoryPicker;
