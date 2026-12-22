export const isImageLocation = (value: string): boolean => {
  if (/^\/(?!\/)/.test(value)) return true;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};

// Supabase Storage に保存したカバー画像のキー。ファイル名は内容の SHA-256。
export const isStorageKey = (value: string): boolean =>
  /^private\/[0-9a-f]{64}$/.test(value);

export const isCoverImage = (value: string): boolean =>
  isStorageKey(value) || isImageLocation(value);

export const decodeRouteParam = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};
