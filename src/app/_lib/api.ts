import { supabase } from "@/utils/supabase";

export class ApiError extends Error {
  readonly status: number;
  readonly issues: Record<string, string>;

  constructor(
    status: number,
    message: string,
    issues: Record<string, string> = {},
  ) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

type ErrorBody = {
  error?: string;
  issues?: Record<string, string>;
};

const request = async (path: string, init?: RequestInit): Promise<Response> => {
  let res: Response;
  try {
    res = await fetch(path, { cache: "no-store", ...init });
  } catch {
    throw new ApiError(0, "サーバーに接続できませんでした");
  }
  if (!res.ok) {
    const body: ErrorBody = await res.json().catch(() => ({}));
    throw new ApiError(
      res.status,
      body.error ?? `リクエストに失敗しました (${res.status})`,
      body.issues,
    );
  }
  return res;
};

// 管理用 API には、ログイン中のユーザのアクセストークンを付けて送る。
const authHeaders = async (path: string): Promise<Record<string, string>> => {
  if (!path.startsWith("/api/admin/")) return {};
  const { data } = await supabase.auth.getSession();
  return data.session
    ? { Authorization: `Bearer ${data.session.access_token}` }
    : {};
};

const send = async <T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> => {
  const res = await request(path, {
    method,
    headers: {
      ...(await authHeaders(path)),
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return res.json();
};

export const api = {
  get: <T>(path: string) => send<T>("GET", path),
  post: <T>(path: string, body: unknown) => send<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => send<T>("PUT", path, body),
  delete: <T>(path: string) => send<T>("DELETE", path),
};

export type Paged<T> = {
  items: T[];
  total: number;
  totalPages: number;
};

export const fetchPaged = async <T>(path: string): Promise<Paged<T>> => {
  const res = await request(path);
  const items: T[] = await res.json();
  return {
    items,
    total: Number(res.headers.get("X-Total-Count") ?? items.length),
    totalPages: Number(res.headers.get("X-Total-Pages") ?? 1),
  };
};

export const errorMessage = (error: unknown): string =>
  error instanceof ApiError ? error.message : "予期しないエラーが発生しました";
