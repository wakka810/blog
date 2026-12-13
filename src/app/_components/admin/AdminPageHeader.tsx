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
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="mb-2 inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
      {description && <p className="mt-1 text-sm text-mute">{description}</p>}
    </header>
  );
};

export default AdminPageHeader;
