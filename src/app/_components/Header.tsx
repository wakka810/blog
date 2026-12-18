"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import LogoMark from "@/app/_components/ui/LogoMark";
import { site } from "@/app/_lib/site";

const NAV_ITEMS = [
  {
    href: "/",
    label: "記事",
    isActive: (pathname: string) =>
      pathname === "/" || pathname.startsWith("/posts/"),
  },
  {
    href: "/about",
    label: "About",
    isActive: (pathname: string) => pathname === "/about",
  },
];

// 公開デモには管理画面もログインも無いので、Supabase のクライアントごと読み込まない。
const AuthMenu =
  process.env.NEXT_PUBLIC_DEMO === "1"
    ? null
    : dynamic(() => import("./AuthMenu"), { ssr: false });

const itemClass = (active: boolean) =>
  cn(
    "rounded-md px-1.5 py-2 text-sm transition-colors sm:px-3 sm:py-1.5",
    active
      ? "bg-white/70 font-medium text-accent-strong"
      : "text-ink-soft hover:bg-white/50 hover:text-accent-strong",
  );

const Header: React.FC = () => {
  const pathname = usePathname();
  return (
    <header className="border-b border-ink/10">
      <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-x-2 px-3 whitespace-nowrap sm:gap-x-4 sm:px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-lg font-medium tracking-tight"
        >
          <LogoMark className="size-6" />
          {site.name}
        </Link>
        <nav aria-label="メインメニュー" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={itemClass(active)}
              >
                {item.label}
              </Link>
            );
          })}
          {AuthMenu && <AuthMenu itemClass={itemClass} />}
        </nav>
      </div>
    </header>
  );
};

export default Header;
