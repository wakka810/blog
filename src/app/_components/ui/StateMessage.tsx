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
        "rounded-md border border-dashed px-6 py-10 text-center",
        tone === "error" ? "border-danger" : "border-line-strong",
      )}
    >
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1 text-sm text-mute">{description}</p>}
      {children && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
};

export const Loading: React.FC<{ label?: string }> = (props) => {
  const { label = "読み込み中" } = props;
  return (
    <div role="status" className="flex items-center gap-2 py-10 text-mute">
      <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
      {label}
    </div>
  );
};

export default StateMessage;
