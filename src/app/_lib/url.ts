export const isImageLocation = (value: string): boolean => {
  if (/^\/(?!\/)/.test(value)) return true;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};
