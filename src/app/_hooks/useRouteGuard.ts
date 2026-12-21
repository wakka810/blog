import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/app/_hooks/useAuth";
import { loginPath } from "@/app/_lib/auth";
import { signOut } from "@/utils/supabase";

// 未ログインならログインページへ移動する。ログイン後に元のページへ戻れるよう、現在のパスを渡す。
export const useRouteGuard = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, session } = useAuth();
  const isLoggingOut = useRef(false);

  useEffect(() => {
    if (isLoading || isLoggingOut.current) return;
    if (session === null) {
      router.replace(loginPath(pathname + window.location.search));
    }
  }, [isLoading, pathname, router, session]);

  // 自分でログアウトしたときは、ログインページではなくトップページへ移動する。
  const logout = useCallback(async () => {
    isLoggingOut.current = true;
    await signOut();
    router.replace("/");
  }, [router]);

  return { isAuthenticated: session !== null, session, logout };
};
