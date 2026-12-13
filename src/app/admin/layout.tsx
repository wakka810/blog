"use client";
import AdminNav from "@/app/_components/admin/AdminNav";

type Props = {
  children: React.ReactNode;
};

const AdminLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <div className="min-h-dvh">
      <AdminNav />
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
