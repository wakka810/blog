"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type Props = {
  title: string;
  description?: string;
  tone?: "neutral" | "error";
  children?: React.ReactNode;
};

const StateMessage: React.FC<Props> = (props) => {
  const { title, description, tone = "neutral", children } = props;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "border px-5 py-8 text-center",
        tone === "error"
          ? "border-danger bg-danger-wash"
          : "border-ink bg-wash",
      )}
    >
      <p className="font-serif text-sm font-bold text-ink">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-ink-soft">{description}</p>
      )}
      {children && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
};

export const Loading: React.FC<{ label?: string }> = (props) => {
  const { label = "読み込み中..." } = props;
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border border-ink bg-wash py-8 font-serif text-xs text-ink-soft"
    >
      <FontAwesomeIcon icon={faSpinner} className="animate-spin text-ink" />
      {label}
    </div>
  );
};

export default StateMessage;
