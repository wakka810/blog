"use client";
import Image from "next/image";
import PageTitle from "@/app/_components/ui/PageTitle";
import { site } from "@/app/_lib/site";

const LINKS = [
  { label: "GitHub", text: "wakka810", href: "https://github.com/wakka810" },
  {
    label: "Discord",
    text: "810i",
    href: "https://discord.com/users/1118498259833454612",
  },
  {
    label: "ポートフォリオ",
    text: "portfolio.wakka.moe",
    href: "https://portfolio.wakka.moe/",
  },
];

const DESCRIPTION =
  "記事とカテゴリを自作の Web API でデータベースに保存する管理画面つきのブログです。本文は HTML として保存し、保存時と表示時の両方でサニタイズしています。";

const SPEC_ROWS: [string, string][] = [
  ["タイトル", site.name],
  ["ジャンル", "技術・設計記録ブログ"],
  ["制作者", "Wakka"],
  ["フレームワーク", "Next.js 16 (App Router) / React 19 / TypeScript"],
  ["データ", "Prisma 7 + PostgreSQL (Supabase)"],
  ["認証・画像", "Supabase Auth / Supabase Storage"],
  ["画面・エディタ", "Tailwind CSS 4 / SWR / React Hook Form + Zod / Tiptap"],
  ["サニタイズ", "保存時・表示時の二重サニタイズ (DOMPurify)"],
];

const Page: React.FC = () => {
  return (
    <main className="grid gap-3 md:grid-cols-2 md:items-start">
      <PageTitle title="About" />

      <section aria-labelledby="site-heading" className="panel-box">
        <h1 id="site-heading" className="panel-bar">
          サイト概要
        </h1>
        <div className="p-3 text-xs leading-relaxed text-ink-body">
          <p className="border-b border-line pb-2.5 text-ink-soft">
            {DESCRIPTION}
          </p>
          <table className="mt-2 w-full border-collapse text-xs">
            <tbody>
              {SPEC_ROWS.map(([term, detail]) => (
                <tr key={term} className="align-top">
                  <th
                    scope="row"
                    className="w-24 py-1.5 pr-2.5 text-right font-bold whitespace-nowrap text-ink"
                  >
                    {term}
                  </th>
                  <td className="py-1.5 text-ink-body">{detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="space-y-3">
        <section aria-labelledby="author-heading" className="panel-box">
          <h2 id="author-heading" className="panel-bar">
            制作者
          </h2>
          <div className="p-3 text-xs leading-relaxed text-ink-body">
            <div className="flex items-start gap-3">
              <Image
                src="/images/avatar.png"
                alt="Wakka のアイコン"
                width={192}
                height={192}
                preload
                className="size-20 shrink-0 border border-ink bg-white"
              />
              <div>
                <p className="font-serif text-lg font-bold text-ink">Wakka</p>
                <p className="mt-1 text-ink-soft">
                  大阪の高専生です。プログラミングと技術を楽しんでいます。
                </p>
              </div>
            </div>
            <p className="mt-3 border-t border-line pt-2.5 text-ink-body">
              2024年4月に高専に入学しました。このブログには開発の途中で調べたことや設計で決めたことを書き残しています。
            </p>
          </div>
        </section>

        <section aria-labelledby="links-heading" className="panel-box">
          <h2 id="links-heading" className="panel-bar">
            関連リンク
          </h2>
          <div className="p-3 text-xs">
            <table className="w-full border-collapse">
              <tbody>
                {LINKS.map((link) => (
                  <tr key={link.label} className="align-top">
                    <th
                      scope="row"
                      className="w-24 py-1.5 pr-2.5 text-right font-bold whitespace-nowrap text-ink"
                    >
                      {link.label}
                    </th>
                    <td className="py-1.5">
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-ink underline underline-offset-2 hover:text-accent-strong"
                      >
                        {link.text}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Page;
