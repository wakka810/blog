"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { LinkButton } from "@/app/_components/ui/Button";

type Props = {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
};

const Pagination: React.FC<Props> = (props) => {
  const { page, totalPages, hrefFor } = props;
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="ページ送り"
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-3"
    >
      <div>
        {page > 1 && (
          <LinkButton href={hrefFor(page - 1)} size="sm">
            <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
            前へ
          </LinkButton>
        )}
      </div>
      <span
        className="text-xs font-bold tracking-widest text-ink tabular-nums"
        style={{ fontFamily: "var(--font-roman)" }}
      >
        {page} / {totalPages}
      </span>
      <div className="justify-self-end">
        {page < totalPages && (
          <LinkButton href={hrefFor(page + 1)} size="sm">
            次へ
            <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
          </LinkButton>
        )}
      </div>
    </nav>
  );
};

export default Pagination;
