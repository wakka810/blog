import { z } from "zod";

export const ADMIN_HOME = "/admin";

export const loginInputSchema = z.object({
  email: z
    .string("メールアドレスを入力してください")
    .trim()
    .min(1, "メールアドレスを入力してください")
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "メールアドレスの形式で入力してください",
    ),
  password: z
    .string("パスワードを入力してください")
    .min(1, "パスワードを入力してください"),
});

export type LoginInput = z.output<typeof loginInputSchema>;

// 外部サイトへ転送されないよう、ログイン後の移動先は管理画面内のパスに限る。
export const safeNextPath = (next: string | null | undefined): string =>
  next && /^\/admin(?:[/?#]|$)/.test(next) && !next.includes("\\")
    ? next
    : ADMIN_HOME;

export const loginPath = (from?: string): string =>
  from && from !== ADMIN_HOME && safeNextPath(from) === from
    ? `/login?next=${encodeURIComponent(from)}`
    : "/login";

const LOGIN_ERRORS: Record<string, string> = {
  invalid_credentials: "メールアドレスまたはパスワードが違います",
  email_not_confirmed: "メールアドレスの確認が完了していません",
  over_request_rate_limit:
    "試行回数が多すぎます。しばらく待ってからやり直してください",
};

export const loginErrorMessage = (error: {
  code?: string;
  status?: number;
}): string => {
  if (error.code && LOGIN_ERRORS[error.code]) return LOGIN_ERRORS[error.code];
  // supabase-js は、通信できなかったときに status 0 のエラーを返す。
  if (!error.code && !error.status) {
    return "認証サーバに接続できませんでした。通信環境を確認してやり直してください";
  }
  return `ログインできませんでした（${error.code ?? error.status}）`;
};
