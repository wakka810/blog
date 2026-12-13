import Link from "next/link";
import LogoMark from "@/app/_components/ui/LogoMark";
import { site } from "@/app/_lib/site";

const NotFound: React.FC = () => {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-6">
      <title>{`ページが見つかりません | ${site.name}`}</title>
      <LogoMark className="size-8" />
      <p className="mt-6 font-mono text-sm text-mute">404</p>
      <h1 className="mt-1 text-2xl font-bold">ページが見つかりません</h1>
      <p className="mt-2 text-ink-soft">
        URLが間違っているか、ページが移動した可能性があります。
      </p>
      <Link
        href="/"
        className="mt-6 text-accent underline underline-offset-2 hover:text-accent-strong"
      >
        記事一覧へ戻る
      </Link>
    </main>
  );
};

export default NotFound;
