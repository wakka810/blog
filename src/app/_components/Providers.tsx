"use client";
import { SWRConfig } from "swr";
import { api, ApiError } from "@/app/_lib/api";
import { ConfirmProvider } from "@/app/_components/ui/ConfirmDialog";
import { ToastProvider } from "@/app/_components/ui/Toast";

type Props = {
  children: React.ReactNode;
};

const shouldRetry = (error: unknown) =>
  !(error instanceof ApiError) || error.status === 0 || error.status >= 500;

const Providers: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <SWRConfig
      value={{
        fetcher: api.get,
        shouldRetryOnError: shouldRetry,
      }}
    >
      <ToastProvider>
        <ConfirmProvider>{children}</ConfirmProvider>
      </ToastProvider>
    </SWRConfig>
  );
};

export default Providers;
