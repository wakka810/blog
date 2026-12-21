"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faTriangleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type ToastAction = {
  label: string;
  href: string;
};

type Toast = {
  id: number;
  tone: "success" | "error";
  message: string;
  action?: ToastAction;
};

type ToastApi = {
  success: (message: string, action?: ToastAction) => void;
  error: (message: string) => void;
};

const ToastContext = createContext<ToastApi>({
  success: () => {},
  error: () => {},
});

export const useToast = () => useContext(ToastContext);

const MAX_VISIBLE = 3;

type ItemProps = {
  toast: Toast;
  onDismiss: (id: number) => void;
};

const ToastItem: React.FC<ItemProps> = (props) => {
  const { toast, onDismiss } = props;
  const isError = toast.tone === "error";

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), isError ? 8000 : 4500);
    return () => clearTimeout(timer);
  }, [toast.id, isError, onDismiss]);

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 border bg-surface px-3.5 py-2.5 text-xs shadow-[2px_2px_0_rgba(13,45,45,0.22)]",
        isError ? "border-danger" : "border-ink",
      )}
    >
      <FontAwesomeIcon
        icon={isError ? faTriangleExclamation : faCircleCheck}
        className={cn("mt-0.5", isError ? "text-danger" : "text-ink")}
      />
      <div className="min-w-0 flex-1 whitespace-pre-line text-ink-body">
        {toast.message}
        {toast.action && (
          <Link
            href={toast.action.href}
            className="ml-2 font-bold text-ink underline underline-offset-2 hover:text-accent-strong"
          >
            {toast.action.label}
          </Link>
        )}
      </div>
      <button
        type="button"
        aria-label="通知を閉じる"
        className="-mr-1 px-1 text-mute hover:text-ink"
        onClick={() => onDismiss(toast.id)}
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </div>
  );
};

type ProviderProps = {
  children: React.ReactNode;
};

export const ToastProvider: React.FC<ProviderProps> = (props) => {
  const { children } = props;
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const toastApi = useMemo<ToastApi>(() => {
    const push = (toast: Omit<Toast, "id">) => {
      const id = nextId.current++;
      setToasts((current) => [
        ...current.slice(1 - MAX_VISIBLE),
        { ...toast, id },
      ]);
    };
    return {
      success: (message, action) => push({ tone: "success", message, action }),
      error: (message) => push({ tone: "error", message }),
    };
  }, []);

  const dismiss = useCallback(
    (id: number) =>
      setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
