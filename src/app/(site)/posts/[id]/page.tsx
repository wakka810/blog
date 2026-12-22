"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import CategoryChip from "@/app/_components/ui/CategoryChip";
import CoverImage from "@/app/_components/ui/CoverImage";
import PageTitle from "@/app/_components/ui/PageTitle";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import { usePost } from "@/app/_hooks/useBlogData";
import { formatDate } from "@/app/_lib/format";
import { estimateReadingMinutes, sanitizePostHtml } from "@/app/_lib/html";
import { decodeRouteParam } from "@/app/_lib/url";
import type { PostDetail } from "@/app/_types/Post";

type ArticleProps = {
  post: PostDetail;
};

const Article: React.FC<ArticleProps> = (props) => {
  const { post } = props;
  const safeHtml = useMemo(
    () => sanitizePostHtml(post.content),
    [post.content],
  );
  const readingMinutes = useMemo(
    () => estimateReadingMinutes(post.content),
    [post.content],
  );
  const publishedOn = formatDate(post.createdAt);
  const updatedOn = formatDate(post.updatedAt);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <Link
          href="/"
          className="font-bold text-ink hover:text-accent-strong hover:underline"
        >
          ◀ 記事一覧へ戻る
        </Link>
        <span className="text-[11px] text-ink-soft tabular-nums">
          読了目安：約{readingMinutes}分
        </span>
      </div>

      <article className="panel-box-paper">
        <div className="panel-bar">
          <span>記事本文</span>
          <span className="text-[11px] font-normal tracking-normal tabular-nums opacity-95">
            公開 <time dateTime={post.createdAt}>{publishedOn}</time>
            {updatedOn !== publishedOn && (
              <>
                {" "}
                ／ 更新 <time dateTime={post.updatedAt}>{updatedOn}</time>
              </>
            )}
          </span>
        </div>

        <header className="border-b border-ink bg-wash px-4 py-3.5 sm:px-5">
          <h1 className="font-serif text-lg leading-snug font-bold text-ink sm:text-[20px]">
            {post.title}
          </h1>
          {post.categories.length > 0 && (
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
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
        </header>

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          <CoverImage
            src={post.coverImageURL}
            alt=""
            preload
            className="mx-auto mb-5 max-w-sm border border-ink"
          />

          <div
            className="prose-post"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      </article>

      {(post.older || post.newer) && (
        <nav aria-label="前後の記事" className="grid gap-3 sm:grid-cols-2">
          {post.older ? (
            <Link
              href={`/posts/${encodeURIComponent(post.older.id)}`}
              className="panel-box group block transition-colors hover:bg-wash-bright"
            >
              <span className="panel-bar text-xs">
                <span className="flex items-center gap-1.5">
                  <FontAwesomeIcon
                    icon={faChevronLeft}
                    className="text-[10px]"
                  />
                  前の記事
                </span>
              </span>
              <span className="block px-3.5 py-3 font-serif text-sm font-bold text-ink group-hover:text-accent-strong">
                {post.older.title}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {post.newer && (
            <Link
              href={`/posts/${encodeURIComponent(post.newer.id)}`}
              className="panel-box group block transition-colors hover:bg-wash-bright sm:text-right"
            >
              <span className="panel-bar justify-end text-xs">
                <span className="flex items-center gap-1.5">
                  次の記事
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="text-[10px]"
                  />
                </span>
              </span>
              <span className="block px-3.5 py-3 font-serif text-sm font-bold text-ink group-hover:text-accent-strong">
                {post.newer.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
};

const Page: React.FC = () => {
  const { id: rawId } = useParams<{ id: string }>();
  const { data: post, error, mutate } = usePost(decodeRouteParam(rawId));

  return (
    <main>
      {post ? (
        <>
          <PageTitle title={post.title} />
          <Article post={post} />
        </>
      ) : error?.status === 404 ? (
        <>
          <PageTitle title="記事が見つかりません" />
          <StateMessage
            title="記事が見つかりません"
            description="削除されたか、URLが間違っている可能性があります。"
          >
            <LinkButton size="sm" href="/">
              記事一覧へ
            </LinkButton>
          </StateMessage>
        </>
      ) : error ? (
        <>
          <PageTitle title="読み込みエラー" />
          <StateMessage
            tone="error"
            title="記事を読み込めませんでした"
            description={error.message}
          >
            <Button size="sm" onClick={() => mutate()}>
              再読み込み
            </Button>
          </StateMessage>
        </>
      ) : (
        <>
          <PageTitle />
          <Loading />
        </>
      )}
    </main>
  );
};

export default Page;
