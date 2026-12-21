import Link from "next/link";
import LogoMark from "@/app/_components/ui/LogoMark";
import { site } from "@/app/_lib/site";

const NotFound: React.FC = () => {
  return (
    <div className="site-bg min-h-dvh">
      <main className="site-column mx-auto flex min-h-dvh w-full max-w-[680px] flex-col items-center justify-center px-4 py-12">
        <title>{`ページが見つかりません | ${site.name}`}</title>
        <section className="panel-box w-full max-w-md">
          <h1 className="panel-bar">
            <span>404 — ページが見つかりません</span>
            <LogoMark inverted className="size-4" />
          </h1>
          <div className="p-5 text-xs leading-relaxed text-ink-body">
            <p className="font-serif text-base font-bold text-ink">
              指定されたページは見つかりませんでした。
            </p>
            <p className="mt-2 text-ink-soft">
              URLが間違っているか、ページが移動・削除された可能性があります。
            </p>
            <div className="mt-5">
              <Link
                href="/"
                className="bevel-btn inline-flex h-8 items-center px-3 text-xs font-bold"
              >
                ◀ 記事一覧へ戻る
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default NotFound;
