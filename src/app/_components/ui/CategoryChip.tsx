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
    "inline-flex items-center border px-1.5 py-px text-[11px] leading-snug",
    active
      ? "border-ink bg-ink font-bold text-white"
      : "border-line bg-column/60 text-ink",
    href &&
      !active &&
      "hover:border-ink hover:bg-white hover:text-accent-strong",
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
