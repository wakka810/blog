"use client";
import { site } from "@/app/_lib/site";

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-5xl px-4 py-6 font-mono text-sm text-mute">
        © {new Date().getFullYear()} {site.name}
      </div>
    </footer>
  );
};

export default Footer;
