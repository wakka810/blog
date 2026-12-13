const PREFIX = "wakka-log:draft:";

// localStorage はプライベートモードや容量超過で例外を投げる。
// 下書きは補助機能なので、失敗しても編集を続けられるようにする。
const attempt = <T>(action: () => T): T | null => {
  try {
    return action();
  } catch {
    return null;
  }
};

export const readDraft = <T>(key: string): T | null =>
  attempt(() => {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  });

export const writeDraft = <T>(key: string, value: T): void => {
  attempt(() =>
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value)),
  );
};

export const clearDraft = (key: string): void => {
  attempt(() => window.localStorage.removeItem(PREFIX + key));
};
