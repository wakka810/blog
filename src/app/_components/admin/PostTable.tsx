"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { cn } from "cn";
import CategoryChip from "@/app/_components/ui/CategoryChip";
import CoverImage from "@/app/_components/ui/CoverImage";
import { formatDate } from "@/app/_lib/format";
import type { PostSummary } from "@/app/_types/Post";

const headClass = "py-2.5 pr-3 font-medium";
const dateCellClass =
  "hidden py-3 pr-3 font-mono text-sm whitespace-nowrap text-mute lg:table-cell";
const rowActionClass =
  "inline-flex min-h-8 items-center whitespace-nowrap underline-offset-2 hover:underline";

type Props = {
  posts: PostSummary[];
  selectedIds: ReadonlySet<string>;
  activeCategoryId: string;
  categoryHref: (categoryId: string) => string;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onDelete: (post: PostSummary) => void;
};

const PostTable: React.FC<Props> = (props) => {
  const {
    posts,
    selectedIds,
    activeCategoryId,
    categoryHref,
    onToggle,
    onToggleAll,
    onDelete,
  } = props;
  const selectAllRef = useRef<HTMLInputElement>(null);
  const selectedCount = posts.filter((post) => selectedIds.has(post.id)).length;
  const allSelected = selectedCount === posts.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = selectedCount > 0 && !allSelected;
    }
  }, [selectedCount, allSelected]);

  return (
    <table className="w-full border-collapse text-left">
      <thead className="border-b border-ink bg-ink text-xs text-white">
        <tr>
          <th scope="col" className="w-10 py-2.5 pl-3">
            <input
              ref={selectAllRef}
              type="checkbox"
              aria-label="このページの投稿をすべて選択"
              checked={allSelected}
              onChange={onToggleAll}
              className="size-4 align-middle accent-accent"
            />
          </th>
          <th scope="col" className={headClass}>
            タイトル
          </th>
          <th
            scope="col"
            className={cn(headClass, "hidden w-52 lg:table-cell")}
          >
            カテゴリ
          </th>
          <th
            scope="col"
            className={cn(headClass, "hidden w-28 lg:table-cell")}
          >
            公開日
          </th>
          <th
            scope="col"
            className={cn(headClass, "hidden w-28 lg:table-cell")}
          >
            更新日
          </th>
        </tr>
      </thead>
      <tbody>
        {posts.map((post) => (
          <tr
            key={post.id}
            className={cn(
              "border-b border-line align-top last:border-0",
              selectedIds.has(post.id) && "bg-accent-wash/50",
            )}
          >
            <td className="py-3 pl-3">
              <input
                type="checkbox"
                aria-label={`「${post.title}」を選択`}
                checked={selectedIds.has(post.id)}
                onChange={() => onToggle(post.id)}
                className="mt-1 size-4 accent-accent"
              />
            </td>
            <td className="py-3 pr-3">
              <div className="flex gap-3">
                <CoverImage
                  src={post.coverImageKey}
                  alt=""
                  className="hidden w-20 shrink-0 self-start border border-ink sm:block"
                />
                <div className="min-w-0">
                  <Link
                    href={`/admin/posts/${encodeURIComponent(post.id)}`}
                    className="font-bold text-ink hover:text-accent-strong hover:underline"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-mute lg:hidden">
                    <span className="font-mono">
                      {formatDate(post.createdAt)}
                    </span>
                    {post.categories.length > 0 &&
                      ` · ${post.categories.map((c) => c.name).join("、")}`}
                  </p>
                  <div className="flex flex-wrap gap-x-4 text-xs">
                    <Link
                      href={`/admin/posts/${encodeURIComponent(post.id)}`}
                      aria-label={`「${post.title}」を編集`}
                      className={cn(rowActionClass, "text-accent")}
                    >
                      編集
                    </Link>
                    <Link
                      href={`/posts/${encodeURIComponent(post.id)}`}
                      aria-label={`「${post.title}」を表示`}
                      className={cn(rowActionClass, "text-ink-soft")}
                    >
                      表示
                    </Link>
                    <button
                      type="button"
                      aria-label={`「${post.title}」を削除`}
                      className={cn(rowActionClass, "text-danger")}
                      onClick={() => onDelete(post)}
                    >
                      削除
                    </button>
                  </div>
                </div>
              </div>
            </td>
            <td className="hidden py-3 pr-3 lg:table-cell">
              {post.categories.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {post.categories.map((category) => (
                    <li key={category.id}>
                      <CategoryChip
                        name={category.name}
                        href={categoryHref(category.id)}
                        active={category.id === activeCategoryId}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-sm text-mute">—</span>
              )}
            </td>
            <td className={dateCellClass}>{formatDate(post.createdAt)}</td>
            <td className={dateCellClass}>{formatDate(post.updatedAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default PostTable;
