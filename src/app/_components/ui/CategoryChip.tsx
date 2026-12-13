"use client";
import Link from "next/link";
import { cn } from "cn";

type Props = {
  name: string;
  href?: string;
  active?: boolean;
};

const CategoryChip: React.FC<Props> = (props) => {
  const { name, href, active = false } = props;
  const className = cn(
    "inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium",
    active
      ? "border-accent bg-accent-wash text-accent-strong"
      : "border-line-strong text-ink-soft",
    href && !active && "hover:border-accent hover:text-accent",
  );
  return href ? (
    <Link href={href} className={className}>
      {name}
    </Link>
  ) : (
    <span className={className}>{name}</span>
  );
};

export default CategoryChip;
