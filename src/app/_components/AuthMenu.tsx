"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { useAuth } from "@/app/_hooks/useAuth";
import { signOut } from "@/utils/supabase";

type Props = {
  itemClass: (active: boolean) => string;
};

// 未ログインなら「LOGIN」、ログイン済みなら「ADMIN」「LOGOUT」を表示する。
const AuthMenu: React.FC<Props> = (props) => {
  const { itemClass } = props;
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, session } = useAuth();

  const logout = async () => {
    await signOut();
    router.replace("/");
  };

  if (isLoading) {
    return (
      <span
        aria-hidden="true"
        className={cn(itemClass(false), "pointer-events-none opacity-60")}
      >
        ···
      </span>
    );
  }
  if (!session) {
    const active = pathname === "/login";
    return (
      <Link
        href="/login"
        title="管理者ログイン"
        aria-current={active ? "page" : undefined}
        className={itemClass(active)}
      >
        LOGIN
      </Link>
    );
  }
  return (
    <>
      <Link href="/admin" title="管理画面" className={itemClass(false)}>
        ADMIN
      </Link>
      <button
        type="button"
        title="ログアウト"
        onClick={logout}
        className={cn(itemClass(false), "cursor-pointer")}
      >
        LOGOUT
      </button>
    </>
  );
};

export default AuthMenu;
