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
    <article>
      <header>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm text-mute">
          <time dateTime={post.createdAt}>{publishedOn}</time>
          {updatedOn !== publishedOn && (
            <span>
              更新 <time dateTime={post.updatedAt}>{updatedOn}</time>
            </span>
          )}
          <span>約{readingMinutes}分で読めます</span>
        </div>
        <h1 className="mt-3 text-3xl leading-tight font-bold md:text-4xl">
          {post.title}
        </h1>
        {post.categories.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {post.categories.map((category) => (
              <li key={category.id}>
                <CategoryChip
                  name={category.name}
                  href={`/?categoryId=${category.id}`}
                />
              </li>
            ))}
          </ul>
        )}
      </header>

      <CoverImage
        src={post.coverImageKey}
        alt=""
        preload
        className="mx-auto mt-6 max-w-md rounded-md border border-line"
      />

      <div
        className="prose-post mt-8"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />

      {(post.older || post.newer) && (
        <nav
          aria-label="前後の記事"
          className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
        >
          {post.older ? (
            <Link
              href={`/posts/${post.older.id}`}
              className="group rounded-md border border-line p-4 hover:border-accent"
            >
              <span className="flex items-center gap-1.5 text-xs text-mute">
                <FontAwesomeIcon icon={faChevronLeft} />
                前の記事
              </span>
              <span className="mt-1 block font-medium group-hover:text-accent">
                {post.older.title}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {post.newer && (
            <Link
              href={`/posts/${post.newer.id}`}
              className="group rounded-md border border-line p-4 hover:border-accent sm:text-right"
            >
              <span className="flex items-center gap-1.5 text-xs text-mute sm:justify-end">
                次の記事
                <FontAwesomeIcon icon={faChevronRight} />
              </span>
              <span className="mt-1 block font-medium group-hover:text-accent">
                {post.newer.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
};

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: post, error, mutate } = usePost(id);

  return (
    <main className="mx-auto max-w-[44rem]">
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
            <LinkButton href="/">記事一覧へ</LinkButton>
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
            <Button onClick={() => mutate()}>再読み込み</Button>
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
