"use client";
import { site } from "@/app/_lib/site";

const Footer: React.FC = () => {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="flex min-h-[30px] items-center justify-end px-4 py-1.5 text-[11px] tracking-wide">
        Copyright (c) {new Date().getFullYear()} {site.name} All Rights
        Reserved.
      </div>
    </footer>
  );
};

export default Footer;
