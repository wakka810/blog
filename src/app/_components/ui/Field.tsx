"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

export const controlClass = (invalid = false) =>
  cn(
    "block w-full rounded-none border bg-white px-2.5 text-ink placeholder:text-mute",
    "focus:border-ink focus:outline-none disabled:bg-wash disabled:text-mute",
    invalid ? "border-danger" : "border-field",
  );

export const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

type FieldErrorProps = {
  id?: string;
  message: string;
};

export const FieldError: React.FC<FieldErrorProps> = (props) => {
  const { id, message } = props;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs text-danger"
    >
      <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5" />
      {message}
    </p>
  );
};

type Props = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
};

const Field: React.FC<Props> = (props) => {
  const { id, label, error, hint, required, className, children } = props;
  return (
    <div className={cn("space-y-1", className)}>
      <label
        htmlFor={id}
        className="block font-serif text-xs font-bold text-ink"
      >
        {label}
        {required && (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-mute">
            {hint}
          </p>
        )
      )}
    </div>
  );
};

export default Field;
