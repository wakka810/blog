"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dangerGhost";
type Size = "sm" | "md";

type StyleProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-wash",
  ghost: "text-ink-soft hover:bg-wash hover:text-ink",
  danger: "bg-danger text-white hover:bg-danger-strong",
  dangerGhost: "text-danger hover:bg-danger-wash hover:text-danger-strong",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
};

const buttonClass = ({
  variant = "secondary",
  size = "md",
  className,
}: StyleProps) =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );

type ButtonProps = StyleProps &
  Omit<React.ComponentProps<"button">, "className"> & {
    loading?: boolean;
  };

const Button: React.FC<ButtonProps> = (props) => {
  const {
    variant,
    size,
    className,
    loading = false,
    disabled,
    children,
    ...rest
  } = props;
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={buttonClass({ variant, size, className })}
    >
      {loading && <FontAwesomeIcon icon={faSpinner} className="animate-spin" />}
      {children}
    </button>
  );
};

type LinkButtonProps = StyleProps &
  Omit<React.ComponentProps<typeof Link>, "className">;

export const LinkButton: React.FC<LinkButtonProps> = (props) => {
  const { variant, size, className, ...rest } = props;
  return (
    <Link {...rest} className={buttonClass({ variant, size, className })} />
  );
};

export default Button;
