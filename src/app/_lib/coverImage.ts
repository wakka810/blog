import { supabase } from "@/utils/supabase";
import { isStorageKey } from "./url";

const BUCKET = "cover-image";
export const COVER_IMAGE_MAX_MB = 5;

// ストレージキーは公開 URL に変換し、URL やサイト内パスはそのまま使う。
export const coverImageUrl = (value: string): string =>
  isStorageKey(value)
    ? supabase.storage.from(BUCKET).getPublicUrl(value).data.publicUrl
    : value;

const sha256Hex = async (file: File): Promise<string> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await file.arrayBuffer(),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

// ファイル名を内容のハッシュ値にする。日本語のファイル名でも保存でき、同じ画像は1つにまとまる。
export const uploadCoverImage = async (file: File): Promise<string> => {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    throw new Error("PNG・JPEG・WebP などの画像ファイルを選択してください");
  }
  if (file.size > COVER_IMAGE_MAX_MB * 1024 * 1024) {
    throw new Error(`画像は ${COVER_IMAGE_MAX_MB}MB 以下にしてください`);
  }
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(`private/${await sha256Hex(file)}`, file, {
      upsert: true,
      contentType: file.type,
    });
  if (error) {
    throw new Error(`画像のアップロードに失敗しました（${error.message}）`);
  }
  return supabase.storage.from(BUCKET).getPublicUrl(data.path).data.publicUrl;
};
