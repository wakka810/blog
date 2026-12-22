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
        "relative border-b border-line px-3 py-2.5 last:border-b-0 hover:bg-wash-bright",
        featured && "bg-white/60",
      )}
    >
      <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_6.5rem] sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {featured && (
              <span className="text-[11px] font-bold text-danger">NEW!</span>
            )}
            <time
              dateTime={post.createdAt}
              className="text-[11px] font-bold text-ink tabular-nums"
            >
              {formatDate(post.createdAt)}
            </time>
            {post.categories.length > 0 && (
              <ul className="relative z-10 flex flex-wrap gap-1">
                {post.categories.map((category) => (
                  <li key={category.id}>
                    <CategoryChip
                      name={category.name}
                      href={`/?categoryId=${encodeURIComponent(category.id)}`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <h2 className="mt-1 font-serif text-[14px] leading-snug font-bold text-ink">
            <Link
              href={`/posts/${encodeURIComponent(post.id)}`}
              className="after:absolute after:inset-0 hover:text-accent-strong hover:underline"
            >
              {post.title}
            </Link>
          </h2>
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-ink-soft">
            {post.excerpt}
          </p>
        </div>
        <CoverImage
          src={post.coverImageURL}
          alt=""
          preload={featured}
          className="hidden border border-ink sm:flex"
        />
      </div>
    </article>
  );
};

export default PostSummary;
