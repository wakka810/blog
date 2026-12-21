"use client";
import AdminNav from "@/app/_components/admin/AdminNav";
import { useRouteGuard } from "@/app/_hooks/useRouteGuard";

type Props = {
  children: React.ReactNode;
};

const AdminLayout: React.FC<Props> = (props) => {
  const { children } = props;
  const { isAuthenticated, session, logout } = useRouteGuard();

  // ログイン済みと確認できるまでは、管理画面の内容を表示しない。
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-dvh bg-column/60 text-sm text-ink">
      <AdminNav email={session?.user.email} onLogout={logout} />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-7">
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
