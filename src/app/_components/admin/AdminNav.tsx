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
    <div className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-y-2 px-4 py-2 sm:gap-x-6 sm:py-3 md:px-8">
        <Link
          href="/admin"
          className="flex items-center gap-2 font-mono font-medium"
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
                  "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm",
                  active
                    ? "bg-paper/15 font-medium text-white"
                    : "text-paper/70 hover:bg-paper/10 hover:text-paper",
                )}
              >
                <FontAwesomeIcon icon={item.icon} fixedWidth />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-x-4 text-sm">
          {email && (
            <span className="hidden max-w-56 truncate text-paper/60 lg:inline">
              {email}
            </span>
          )}
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md py-2 text-paper/80 hover:text-paper"
          >
            サイトを表示
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="text-xs"
            />
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex cursor-pointer items-center gap-2 rounded-md py-2 text-paper/80 hover:text-paper"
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
