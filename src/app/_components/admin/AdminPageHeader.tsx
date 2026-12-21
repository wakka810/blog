"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";

type Props = {
  title: string;
  back?: { href: string; label: string };
  description?: React.ReactNode;
  children?: React.ReactNode;
};

const AdminPageHeader: React.FC<Props> = (props) => {
  const { title, back, description, children } = props;
  return (
    <header className="mb-5 border-b border-ink pb-3">
      {back && (
        <Link
          href={back.href}
          className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-ink hover:text-accent-strong hover:underline"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-xl font-bold text-ink">{title}</h1>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
      {description && (
        <p className="mt-1 text-xs text-ink-soft">{description}</p>
      )}
    </header>
  );
};

export default AdminPageHeader;
