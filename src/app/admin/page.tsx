"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faFileLines,
  faPenToSquare,
  faPlus,
  faTags,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import PageTitle from "@/app/_components/ui/PageTitle";
import { useCategories, usePosts } from "@/app/_hooks/useBlogData";

type Item = {
  href: string;
  icon: IconDefinition;
  label: string;
  description: string;
};

const Page: React.FC = () => {
  const posts = usePosts({ pageSize: 1 });
  const categories = useCategories();
  const count = (n: number | undefined) =>
    n === undefined ? "" : `（${n} 件）`;

  const items: Item[] = [
    {
      href: "/admin/posts",
      icon: faFileLines,
      label: "投稿の一覧",
      description: `投稿を探して、編集・削除します${count(posts.data?.total)}`,
    },
    {
      href: "/admin/posts/new",
      icon: faPenToSquare,
      label: "投稿の新規作成",
      description: "新しい記事を書いて公開します",
    },
    {
      href: "/admin/categories",
      icon: faTags,
      label: "カテゴリの一覧",
      description: `カテゴリの名前を変更・削除します${count(categories.data?.length)}`,
    },
    {
      href: "/admin/categories/new",
      icon: faPlus,
      label: "カテゴリの新規作成",
      description: "記事を分類するカテゴリを追加します",
    },
  ];

  return (
    <main>
      <PageTitle title="管理" />
      <AdminPageHeader title="管理者用機能の一覧" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group flex h-full items-center gap-4 rounded-md border border-line bg-surface p-4 hover:border-accent"
            >
              <FontAwesomeIcon
                icon={item.icon}
                fixedWidth
                className="text-xl text-accent"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.label}</span>
                <span className="block text-sm text-mute">
                  {item.description}
                </span>
              </span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="text-mute group-hover:text-accent"
              />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Page;
