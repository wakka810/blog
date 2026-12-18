"use client";
import Link from "next/link";
import { cn } from "cn";
import CategoryChip from "@/app/_components/ui/CategoryChip";
import CoverImage from "@/app/_components/ui/CoverImage";
import { formatDate } from "@/app/_lib/format";
import type { PostSummary as Post } from "@/app/_types/Post";

type Props = {
  post: Post;
  featured?: boolean;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post, featured = false } = props;
  return (
    <article
      className={cn(
        "relative grid gap-x-6 gap-y-4 border-b border-line",
        featured
          ? "pb-8 md:grid-cols-2 md:items-center"
          : "py-6 sm:grid-cols-[minmax(0,1fr)_11rem]",
      )}
    >
      <div className={cn(featured ? "md:order-2" : "min-w-0")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <time
            dateTime={post.createdAt}
            className="font-mono text-sm text-mute"
          >
            {formatDate(post.createdAt)}
          </time>
          <ul className="relative z-10 flex flex-wrap gap-1.5">
            {post.categories.map((category) => (
              <li key={category.id}>
                <CategoryChip
                  name={category.name}
                  href={`/?categoryId=${category.id}`}
                />
              </li>
            ))}
          </ul>
        </div>
        <h2
          className={cn(
            "mt-2 leading-snug font-bold",
            featured ? "text-2xl md:text-3xl" : "text-lg sm:text-xl",
          )}
        >
          <Link
            href={`/posts/${post.id}`}
            className="transition-colors after:absolute after:inset-0 hover:text-accent"
          >
            {post.title}
          </Link>
        </h2>
        <p
          className={cn(
            "mt-2 text-sm text-ink-soft",
            featured ? "line-clamp-3 md:text-base" : "line-clamp-2",
          )}
        >
          {post.excerpt}
        </p>
      </div>
      <CoverImage
        src={post.coverImageKey}
        alt=""
        preload={featured}
        className={cn(
          "rounded-md border border-line",
          featured ? "order-first md:order-1" : "hidden self-start sm:flex",
        )}
      />
    </article>
  );
};

export default PostSummary;
