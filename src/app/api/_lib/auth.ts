import type { NextRequest } from "next/server";
import { supabase } from "@/utils/supabase";
import { HttpError } from "./http";

// Authorization ヘッダのアクセストークン (JWT) を Supabase で検証する。
// 新規ユーザ登録を無効にしているので、ログインできるユーザは管理者だけになる。
export const requireAdmin = async (req: NextRequest) => {
  const match = (req.headers.get("Authorization") ?? "").match(
    /^Bearer\s+(.+)$/i,
  );
  const token = match?.[1].trim() ?? "";
  if (!token) {
    throw new HttpError(401, "ログインが必要です");
  }
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    if (error && !error.status) {
      throw new HttpError(503, "認証サーバに接続できませんでした");
    }
    throw new HttpError(
      401,
      "ログインの有効期限が切れています。ログインし直してください",
    );
  }
  return data.user;
};
