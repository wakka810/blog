"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faFileLines,
  faRightFromBracket,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import LogoMark from "@/app/_components/ui/LogoMark";
import { site } from "@/app/_lib/site";

const NAV_ITEMS = [
  {
    href: "/admin/posts",
    label: "投稿",
    icon: faFileLines,
    isActive: (pathname: string) => pathname.startsWith("/admin/posts"),
  },
  {
    href: "/admin/categories",
    label: "カテゴリ",
    icon: faTags,
    isActive: (pathname: string) => pathname.startsWith("/admin/categories"),
  },
];

type Props = {
  email?: string;
  onLogout: () => void;
};

const AdminNav: React.FC<Props> = (props) => {
  const { email, onLogout } = props;
  const pathname = usePathname();
  return (
    <div className="border-b border-black bg-ink text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-y-2 px-4 py-2 sm:gap-x-6 md:px-6">
        <Link
          href="/admin"
          className="flex items-center gap-2 font-serif text-base font-bold tracking-wider"
        >
          <LogoMark inverted className="size-6" />
          {site.name}
        </Link>
        <nav
          aria-label="管理メニュー"
          className="order-last flex w-full gap-1 sm:order-none sm:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2 border px-3 py-1.5 text-xs font-bold tracking-wider transition-colors",
                  active
                    ? "border-wash bg-wash text-ink"
                    : "border-white/25 text-white/85 hover:border-white/60 hover:bg-accent-strong hover:text-white",
                )}
              >
                <FontAwesomeIcon icon={item.icon} fixedWidth />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-x-4 text-xs">
          {email && (
            <span className="hidden max-w-56 truncate text-white/65 lg:inline">
              {email}
            </span>
          )}
          <Link
            href="/"
            className="flex items-center gap-1.5 py-1.5 text-white/85 hover:text-white hover:underline"
          >
            サイトを表示
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="text-[11px]"
            />
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex cursor-pointer items-center gap-1.5 py-1.5 text-white/85 hover:text-white hover:underline"
          >
            <FontAwesomeIcon icon={faRightFromBracket} />
            ログアウト
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminNav;
