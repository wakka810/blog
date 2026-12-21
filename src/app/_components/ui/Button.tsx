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
  primary:
    "border border-ink bg-ink text-white hover:border-accent-strong hover:bg-accent-strong",
  secondary: "bevel-btn",
  ghost: "text-ink-soft hover:bg-wash hover:text-ink",
  danger:
    "border border-danger bg-danger text-white hover:border-danger-strong hover:bg-danger-strong",
  dangerGhost: "text-danger hover:bg-danger-wash hover:text-danger-strong",
};

const SIZES: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs",
  md: "h-9 px-3.5 text-sm",
};

const buttonClass = ({
  variant = "secondary",
  size = "md",
  className,
}: StyleProps) =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-none font-medium whitespace-nowrap transition-colors",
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
