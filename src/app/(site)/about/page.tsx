"use client";
import Image from "next/image";
import PageTitle from "@/app/_components/ui/PageTitle";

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
  "記事とカテゴリを自作の Web API 経由でデータベースに保存する、管理画面つきのブログです。本文は HTML として保存し、保存時と表示時の両方でサニタイズしています。";

const STACK = [
  ["フレームワーク", "Next.js 16 (App Router) / React 19 / TypeScript"],
  ["データ", "Prisma 7 + PostgreSQL (Supabase)"],
  ["認証・画像", "Supabase Auth / Supabase Storage"],
  ["画面", "Tailwind CSS 4 / SWR / React Hook Form + Zod / Tiptap"],
];

const rowClass = "grid gap-x-4 py-3 sm:grid-cols-[8rem_1fr]";

const Page: React.FC = () => {
  return (
    <main className="mx-auto max-w-[44rem]">
      <PageTitle title="About" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Image
          src="/images/avatar.png"
          alt="Wakka のアイコン"
          width={192}
          height={192}
          preload
          className="size-24 shrink-0 rounded-full border border-line"
        />
        <div>
          <h1 className="text-3xl font-bold">Wakka</h1>
          <p className="mt-1 text-ink-soft">
            大阪の高専生です。プログラミングと技術を楽しんでいます。
          </p>
        </div>
      </div>
      <p className="mt-6 text-ink-soft">
        2024年4月に高専に入学しました。このブログには、開発の途中で調べたことや、設計で決めたことを書き残しています。
      </p>
      <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
        {LINKS.map((link) => (
          <div key={link.label} className={rowClass}>
            <dt className="text-mute">{link.label}</dt>
            <dd>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline underline-offset-2 hover:text-accent-strong"
              >
                {link.text}
              </a>
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="site-heading" className="mt-12">
        <h2 id="site-heading" className="text-xl font-bold">
          このサイトについて
        </h2>
        <p className="mt-3 text-ink-soft">{DESCRIPTION}</p>
        <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
          {STACK.map(([term, detail]) => (
            <div key={term} className={rowClass}>
              <dt className="text-mute">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
};

export default Page;
