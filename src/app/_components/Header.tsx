"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import AuthMenu from "@/app/_components/AuthMenu";
import SiteLogo from "@/app/_components/ui/SiteLogo";

const NAV_ITEMS = [
  {
    href: "/",
    label: "TOP",
    title: "記事一覧",
    isActive: (pathname: string) =>
      pathname === "/" || pathname.startsWith("/posts/"),
  },
  {
    href: "/about",
    label: "ABOUT",
    title: "このサイトについて",
    isActive: (pathname: string) => pathname === "/about",
  },
];

const itemClass = (active: boolean) =>
  cn("nav-btn min-w-0 flex-1 px-2 text-center", active && "relative z-10");

const Header: React.FC = () => {
  const pathname = usePathname();
  return (
    <header className="px-3 pt-3 pb-2.5">
      <div className="flex items-start justify-between gap-2 px-1 pb-2.5">
        <Link
          href="/"
          aria-label="wakka.log トップページ"
          className="inline-block hover:opacity-90"
        >
          <SiteLogo />
        </Link>

        <div
          className="pt-0.5 text-[11px] font-bold text-ink"
          style={{ fontFamily: "var(--font-roman)" }}
        >
          <a
            href="https://portfolio.wakka.moe/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-accent-strong hover:underline"
          >
            <span aria-hidden="true" className="text-[9px]">
              ▲
            </span>
            Portfolio Top
          </a>
        </div>
      </div>

      {/* 横一列のベベル・ロールオーバーボタンバー */}
      <nav
        aria-label="メインメニュー"
        className="flex divide-x divide-[#a4bccb] border border-[#a4bccb] bg-[#a4bccb]"
      >
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.title}
              aria-current={active ? "page" : undefined}
              className={cn(itemClass(active), "border-0")}
            >
              {item.label}
            </Link>
          );
        })}
        <AuthMenu itemClass={(active) => cn(itemClass(active), "border-0")} />
      </nav>
    </header>
  );
};

export default Header;
