"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { useAuth } from "@/app/_hooks/useAuth";
import { supabase } from "@/utils/supabase";

type Props = {
  itemClass: (active: boolean) => string;
};

// 未ログインなら「ログイン」、ログイン済みなら「管理」「ログアウト」を表示する。
const AuthMenu: React.FC<Props> = (props) => {
  const { itemClass } = props;
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, session } = useAuth();

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  if (isLoading) return null;
  if (!session) {
    const active = pathname === "/login";
    return (
      <Link
        href="/login"
        aria-current={active ? "page" : undefined}
        className={itemClass(active)}
      >
        ログイン
      </Link>
    );
  }
  return (
    <>
      <Link href="/admin" className={itemClass(false)}>
        管理
      </Link>
      <button
        type="button"
        onClick={logout}
        className={cn(itemClass(false), "cursor-pointer")}
      >
        ログアウト
      </button>
    </>
  );
};

export default AuthMenu;
