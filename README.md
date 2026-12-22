# wakka.log

**公開デモ（Vercel）**　<https://wakka-log.vercel.app/>

記事の閲覧・検索・カテゴリ絞り込みを試せます。[管理画面](#管理画面)は、管理者としてログインすると使えます。

開発中に調べたことや設計の理由を書き残すために、Next.js で作った技術ブログです。記事をすばやく探せることと、執筆を中断しても続きから書けることを重視しました。

開発期間　2026年12月2日〜12月22日（約91時間）

[公開ページ](#公開ページ) · [管理画面](#管理画面) · [使用技術](#使用技術) · [動かし方](#動かし方) · [API](#api) · [スマホ版のフルサイズ画像](docs/images/sp-full/)

## ページ一覧

| ページ                                    | URL                      | ソースコード                                                                                                                                                                                                                       |
| ----------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [トップページ](#トップページ)             | `/`                      | [`page.tsx`](<src/app/(site)/page.tsx>) · [記事カード](src/app/_components/PostSummary.tsx) · [絞り込み](src/app/_hooks/usePostListUrl.ts) · [検索](src/app/api/_lib/search.ts)                                                    |
| [記事ページ](#記事ページ)                 | `/posts/[id]`            | [`page.tsx`](<src/app/(site)/posts/[id]/page.tsx>) · [本文の処理](src/app/_lib/html.ts) · [スタイル](src/app/globals.css)                                                                                                          |
| [About](#about)                           | `/about`                 | [`page.tsx`](<src/app/(site)/about/page.tsx>)                                                                                                                                                                                      |
| [ログイン](#ログイン)                     | `/login`                 | [`page.tsx`](<src/app/(site)/login/page.tsx>) · [認証状態の取得](src/app/_hooks/useAuth.ts) · [入力規則と移動先](src/app/_lib/auth.ts) · [Supabase クライアント](src/utils/supabase.ts)                                            |
| [管理メニュー](#管理メニュー)             | `/admin`                 | [`page.tsx`](src/app/admin/page.tsx) · [ルートガード](src/app/_hooks/useRouteGuard.ts) · [共通レイアウト](src/app/admin/layout.tsx)                                                                                                |
| [投稿の一覧](#投稿の一覧)                 | `/admin/posts`           | [`page.tsx`](src/app/admin/posts/page.tsx) · [投稿の表](src/app/_components/admin/PostTable.tsx) · [確認ダイアログ](src/app/_components/ui/ConfirmDialog.tsx) · [通知](src/app/_components/ui/Toast.tsx)                           |
| [投稿の新規作成](#投稿の新規作成)         | `/admin/posts/new`       | [`page.tsx`](src/app/admin/posts/new/page.tsx) · [投稿フォーム](src/app/_components/admin/PostEditor.tsx) · [エディタ](src/app/_components/editor/RichTextEditor.tsx) · [ツールバー](src/app/_components/editor/EditorToolbar.tsx) |
| [投稿の編集](#投稿の編集)                 | `/admin/posts/[id]`      | [`page.tsx`](src/app/admin/posts/[id]/page.tsx) · [投稿フォーム](src/app/_components/admin/PostEditor.tsx) · [カテゴリ選択](src/app/_components/admin/CategoryPicker.tsx) · [下書き](src/app/_lib/draft.ts)                        |
| [カテゴリの一覧](#カテゴリの一覧)         | `/admin/categories`      | [`page.tsx`](src/app/admin/categories/page.tsx) · [投稿数の取得](src/app/api/categories/route.ts)                                                                                                                                  |
| [カテゴリの新規作成](#カテゴリの新規作成) | `/admin/categories/new`  | [`page.tsx`](src/app/admin/categories/new/page.tsx) · [カテゴリフォーム](src/app/_components/admin/CategoryForm.tsx) · [入力規則](src/app/_lib/schemas.ts)                                                                         |
| [カテゴリの編集](#カテゴリの編集)         | `/admin/categories/[id]` | [`page.tsx`](src/app/admin/categories/[id]/page.tsx) · [カテゴリフォーム](src/app/_components/admin/CategoryForm.tsx)                                                                                                              |

## 公開ページ

ページ全体の背景とロゴには[青空の写真](https://commons.wikimedia.org/wiki/File:Blue_Sky_with_Clouds.jpg)（CC0）を WebP に変換して使用し、中央カラムと濃青緑の見出し帯で記事を読みやすくまとめました。

### トップページ

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/home.png" alt="トップページ（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/home.png" alt="トップページ（スマートフォン）" width="200"><br><a href="docs/images/sp-full/home.png">ページ全体</a></td>
  </tr>
</table>

- タイトルと本文を検索し、カテゴリで絞り込めます。検索条件は URL に残るので、結果をそのまま共有できます。
- 通信量を抑えるため、一覧では本文の抜粋だけを取得し、記事を開いたときに全文を読み込みます。
- ページを切り替えても画面が空白にならないよう、[SWR](src/app/_hooks/useBlogData.ts) で読み込み中も直前の一覧を表示します。

![Prisma カテゴリで「404」を検索して記事を開く様子](docs/images/demo-search.gif)

### 記事ページ

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/post.png" alt="記事ページ（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/post.png" alt="記事ページ（スマートフォン）" width="200"><br><a href="docs/images/sp-full/post.png">ページ全体</a></td>
  </tr>
</table>

- 記事の末尾から前後の記事へ、カテゴリ名から同じカテゴリの記事一覧へ移動できます。
- 本文の HTML は保存時と表示時に DOMPurify で処理し、許可したタグと属性だけを残します。

### About

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/about.png" alt="About（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/about.png" alt="About（スマートフォン）" width="200"><br><a href="docs/images/sp-full/about.png">ページ全体</a></td>
  </tr>
</table>

制作者のプロフィールと、このブログの概要・使用技術を紹介しています。

## 管理画面

管理画面（`/admin` 以下）は、Supabase Auth でログインした管理者だけに表示します。

### ログイン

<table>
  <tr><th>PC（入力エラーの表示）</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/login.png" alt="ログイン（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/login.png" alt="ログイン（スマートフォン）" width="200"></td>
  </tr>
</table>

- メールアドレスとパスワードでログインします。入力規則は Zod で定義し、React Hook Form で欄ごとにエラーを表示します。
- 未ログインで管理画面の URL を開くとログインページへ移動し、ログイン後は開こうとしていたページに戻ります。戻り先は管理画面内のパスに限定しています。
- ヘッダの表示は認証状態で切り替わります。未ログインでは「LOGIN」、ログイン済みでは「ADMIN」と「LOGOUT」を表示します。

### 管理メニュー

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin.png" alt="管理メニュー（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin.png" alt="管理メニュー（スマートフォン）" width="200"></td>
  </tr>
</table>

ログイン直後に開くページです。投稿とカテゴリの一覧・新規作成へ移動できます。

### 投稿の一覧

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-posts.png" alt="投稿の一覧（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-posts.png" alt="投稿の一覧（スマートフォン）" width="200"><br><a href="docs/images/sp-full/admin-posts.png">ページ全体</a></td>
  </tr>
</table>

- キーワードやカテゴリで投稿を絞り込み、公開日・更新日・タイトルで並べ替えられます。
- 各行から投稿を編集・削除できます。誤操作を防ぐため、[削除の確認画面](docs/images/pc/admin-posts-delete.png)では最初に「キャンセル」にフォーカスを合わせます。
- 一括削除では `Promise.allSettled()` で投稿ごとに結果を確認し、失敗があれば件数を通知します。

### 投稿の新規作成

<table>
  <tr><th>PC（未入力時のエラー）</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-posts-new.png" alt="投稿の新規作成（PC、入力エラーの表示）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-posts-new.png" alt="投稿の新規作成（スマートフォン）" width="200"><br><a href="docs/images/sp-full/admin-posts-new.png">ページ全体</a></td>
  </tr>
</table>

- 新規作成と編集で共通のエディタを使い、ビジュアル編集と HTML の直接編集を切り替えられます。
- 投稿画面を離れずにカテゴリを追加できます。公開後は作成した記事が開きます。
- カバー画像は Supabase Storage にアップロードするか、URL で指定します。ファイル名を内容の SHA-256 にするので、日本語のファイル名でも保存でき、同じ画像は重複しません。
- 画面と API で Zod の入力規則を共有し、React Hook Form で最初のエラーがある欄にフォーカスを移します。

![新規投稿で見出しと太字を付け、HTML 表示に切り替える様子](docs/images/demo-editor.gif)

### 投稿の編集

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-posts-edit.png" alt="投稿の編集（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-posts-edit.png" alt="投稿の編集（スマートフォン）" width="200"><br><a href="docs/images/sp-full/admin-posts-edit.png">ページ全体</a></td>
  </tr>
</table>

- 記事の内容を確認しながら、更新・削除ができます。
- 下書きは記事ごとにブラウザに自動保存され、次に編集画面を開くと復元できます。
- 本文とカテゴリの変更は Prisma のトランザクションにまとめ、片方だけが保存されるのを防ぎます。

### カテゴリの一覧

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-categories.png" alt="カテゴリの一覧（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-categories.png" alt="カテゴリの一覧（スマートフォン）" width="200"></td>
  </tr>
</table>

- カテゴリ名から編集画面を、投稿数からそのカテゴリの投稿一覧を開けます。
- カテゴリを削除する前に、影響を受ける投稿数を表示します。削除後も記事は残ります。

### カテゴリの新規作成

<table>
  <tr><th>PC（カテゴリ名の重複）</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-categories-new.png" alt="カテゴリの新規作成（PC、重複エラーの表示）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-categories-new.png" alt="カテゴリの新規作成（スマートフォン）" width="200"></td>
  </tr>
</table>

入力中にカテゴリ名の文字数（2〜16文字）と重複を確認し、登録できない場合はその場で理由を表示します。

### カテゴリの編集

<table>
  <tr><th>PC</th><th>スマートフォン</th></tr>
  <tr>
    <td valign="top"><img src="docs/images/pc/admin-categories-edit.png" alt="カテゴリの編集（PC）" width="560"></td>
    <td valign="top"><img src="docs/images/sp/admin-categories-edit.png" alt="カテゴリの編集（スマートフォン）" width="200"></td>
  </tr>
</table>

関連する投稿を確認しながら、カテゴリ名の変更や削除ができます。投稿が6件以上ある場合は「すべて表示」から一覧を開けます。

## 使用技術

- **画面**　Next.js 16（App Router）、React 19、TypeScript、Tailwind CSS 4、SWR
- **投稿フォーム**　Tiptap 3、React Hook Form、Zod 4、DOMPurify
- **データ管理**　Next.js Route Handlers、Prisma 7、PostgreSQL（Supabase）
- **認証・画像**　Supabase Auth、Supabase Storage（`@supabase/supabase-js`）
- **公開**　Vercel、GitHub Actions（Supabase の停止を防ぐ1日1回のアクセス）

## 動かし方

Node.js 24.22.1 以降（22 系は 22.23.4 以降、26 系は 26.12.1 以降）と [Supabase](https://supabase.com/) のプロジェクトを用意し、プロジェクト直下の `.env` に次の4行を記載します。

```dotenv
# Supabase の「Connect」→「ORM」→「Prisma」からコピーする
DATABASE_URL="postgresql://postgres.XXXX:YYYY@POOLER-HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.XXXX:YYYY@POOLER-HOST:5432/postgres"

# 「Settings」→「Data API」の URL（/rest/v1/ は付けない）と、「API Keys」の Publishable key
NEXT_PUBLIC_SUPABASE_URL=https://ZZZZ.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_XXXX
```

`DATABASE_URL` はアプリが、`DIRECT_URL` は `npx prisma db push` などの Prisma CLI が使います。

```bash
npm install
npx prisma generate
npx prisma db push
```

サンプル記事を入れる場合だけ `npx prisma db seed` を実行します。**既存の投稿とカテゴリはすべて削除されます。**

投稿とカテゴリは Prisma からだけ読み書きします。Supabase のプロジェクト作成時に「Enable RLS on new tables automatically」を有効にしていない場合は、「Table Editor」で3つのテーブルの RLS を有効にし、公開キーを使った Data API からの読み書きを防いでください。

Supabase の「Authentication」→「Users」→「Add user」で管理者を1人作成します（「Auto confirm user?」にチェック）。作成後は「Sign In / Providers」で「Allow new users to sign up」をオフにします。管理用 API はログイン済みのユーザをすべて管理者として扱うため、この設定は必須です。

カバー画像のアップロード先として、「Storage」で `cover-image` という名前の Public bucket を作成します。「Policies」で「Give users access to a folder only to authenticated users」のテンプレートを選び、SELECT・INSERT・UPDATE・DELETE のすべてにチェックを入れて保存します。

Vercel に公開するときは、`.env` と同じ4つの環境変数をプロジェクトの「Environment Variables」に設定します。

`npm run dev` で起動し、[記事一覧](http://localhost:3000) を開きます。[管理画面](http://localhost:3000/admin) は、[ログイン](http://localhost:3000/login) すると使えます。

`npm test` で[検索](src/app/api/_lib/search.test.ts)、[本文の処理](src/app/_lib/html.test.ts)、[入力規則](src/app/_lib/schemas.test.ts)、[URL のクエリ](src/app/_lib/postQuery.test.ts)、[URL の処理](src/app/_lib/url.test.ts)、[ログイン](src/app/_lib/auth.test.ts)をテストできます。

## API

| 処理                 | メソッド    | パスと実装                                                                 |
| -------------------- | ----------- | -------------------------------------------------------------------------- |
| 記事一覧             | GET         | [`/api/posts`](src/app/api/posts/route.ts)                                 |
| 記事詳細             | GET         | [`/api/posts/[id]`](src/app/api/posts/[id]/route.ts)                       |
| 投稿の作成           | POST        | [`/api/admin/posts`](src/app/api/admin/posts/route.ts)                     |
| 投稿の更新・削除     | PUT・DELETE | [`/api/admin/posts/[id]`](src/app/api/admin/posts/[id]/route.ts)           |
| カテゴリ一覧         | GET         | [`/api/categories`](src/app/api/categories/route.ts)                       |
| カテゴリの作成       | POST        | [`/api/admin/categories`](src/app/api/admin/categories/route.ts)           |
| カテゴリの更新・削除 | PUT・DELETE | [`/api/admin/categories/[id]`](src/app/api/admin/categories/[id]/route.ts) |

`/api/admin/*` は、`Authorization` ヘッダに Supabase のアクセストークンが必要です。トークンが無い、または無効な場合は 401 を返します（[トークンの検証](src/app/api/_lib/auth.ts) · [トークンの送信](src/app/_lib/api.ts)）。

[リクエスト例（httpYac）](devtools/httpYac/BlogApi.http) · [画像のアップロード](src/app/_lib/coverImage.ts) · [一覧のクエリ](src/app/_lib/postQuery.ts) · [投稿データの処理](src/app/api/_lib/posts.ts) · [エラー処理](src/app/api/_lib/http.ts)
