"use client";
import dynamic from "next/dynamic";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import { Loading } from "@/app/_components/ui/StateMessage";
import PageTitle from "@/app/_components/ui/PageTitle";

const PostEditor = dynamic(() => import("@/app/_components/admin/PostEditor"), {
  ssr: false,
  loading: () => (
    <>
      <AdminPageHeader
        title="新規投稿"
        back={{ href: "/admin/posts", label: "投稿一覧" }}
      />
      <Loading />
    </>
  ),
});

const Page: React.FC = () => {
  return (
    <main>
      <PageTitle title="新規投稿 - 管理" />
      <PostEditor />
    </main>
  );
};

export default Page;
