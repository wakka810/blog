"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Button from "@/app/_components/ui/Button";

type ConfirmOptions = {
  title: string;
  body?: React.ReactNode;
  confirmLabel: string;
  tone?: "danger" | "primary";
};

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm>(async () => false);

export const useConfirm = () => useContext(ConfirmContext);

type Props = {
  children: React.ReactNode;
};

export const ConfirmProvider: React.FC<Props> = (props) => {
  const { children } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);

  const confirm = useCallback<Confirm>(
    (nextOptions) =>
      new Promise((resolve) => {
        resolveRef.current = resolve;
        setOptions(nextOptions);
      }),
    [],
  );

  useEffect(() => {
    if (options) dialogRef.current?.showModal();
  }, [options]);

  const settle = (confirmed: boolean) => {
    resolveRef.current?.(confirmed);
    resolveRef.current = null;
    dialogRef.current?.close();
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-none border border-ink bg-wash p-0 text-ink shadow-[4px_4px_0_rgba(13,45,45,0.28)] backdrop:bg-ink/45"
        onClose={() => {
          resolveRef.current?.(false);
          resolveRef.current = null;
          setOptions(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) settle(false);
        }}
      >
        {options && (
          <div>
            <h2 id="confirm-title" className="panel-bar">
              {options.title}
            </h2>
            <div className="p-4">
              {options.body && (
                <div className="text-xs leading-relaxed text-ink-body">
                  {options.body}
                </div>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <Button size="sm" autoFocus onClick={() => settle(false)}>
                  キャンセル
                </Button>
                <Button
                  size="sm"
                  variant={options.tone ?? "danger"}
                  onClick={() => settle(true)}
                >
                  {options.confirmLabel}
                </Button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmContext.Provider>
  );
};
