"use client";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import Button, { LinkButton } from "@/app/_components/ui/Button";
import StateMessage, { Loading } from "@/app/_components/ui/StateMessage";
import PageTitle from "@/app/_components/ui/PageTitle";
import { usePost } from "@/app/_hooks/useBlogData";
import { decodeRouteParam } from "@/app/_lib/url";

const BACK = { href: "/admin/posts", label: "投稿一覧" };

const PostEditor = dynamic(() => import("@/app/_components/admin/PostEditor"), {
  ssr: false,
  loading: () => (
    <>
      <AdminPageHeader title="投稿を編集" back={BACK} />
      <Loading />
    </>
  ),
});

const Page: React.FC = () => {
  const { id: rawId } = useParams<{ id: string }>();
  const { data: post, error, mutate } = usePost(decodeRouteParam(rawId));

  return (
    <main>
      <PageTitle
        title={
          error?.status === 404
            ? "投稿が見つかりません - 管理"
            : "投稿を編集 - 管理"
        }
      />
      {post ? (
        <PostEditor key={post.id} post={post} />
      ) : error?.status === 404 ? (
        <>
          <AdminPageHeader title="投稿が見つかりません" back={BACK} />
          <StateMessage
            title="この投稿は存在しません"
            description="すでに削除されたか、URLが間違っている可能性があります。"
          >
            <LinkButton href="/admin/posts">投稿一覧へ</LinkButton>
          </StateMessage>
        </>
      ) : error ? (
        <>
          <AdminPageHeader title="投稿を編集" back={BACK} />
          <StateMessage
            tone="error"
            title="投稿を読み込めませんでした"
            description={error.message}
          >
            <Button onClick={() => mutate()}>再読み込み</Button>
          </StateMessage>
        </>
      ) : (
        <>
          <AdminPageHeader title="投稿を編集" back={BACK} />
          <Loading />
        </>
      )}
    </main>
  );
};

export default Page;
