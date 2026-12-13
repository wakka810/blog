import { redirect } from "next/navigation";

const Page: React.FC = () => {
  redirect("/admin/posts");
};

export default Page;
