import { prisma } from "@/lib/prisma";
import { sanitizePostHtml } from "@/app/_lib/html";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const codeBlock = (source: string) =>
  `<pre><code>${escapeHtml(source.trim())}</code></pre>`;

type SeedPost = {
  title: string;
  cover: string;
  createdAt: string;
  updatedAt?: string;
  categories: string[];
  content: string[];
};

const CATEGORY_NAMES = [
  "Next.js",
  "Prisma",
  "React",
  "TypeScript",
  "Web API",
  "セキュリティ",
];

const POSTS: SeedPost[] = [
  {
    title: "このブログについて",
    cover: "about.svg",
    createdAt: "2026-10-30T21:00:00+09:00",
    categories: [],
    content: [
      "<p>開発の途中で調べたことや、設計で決めたことを書き残すためのブログです。ブログのしくみそのものも、記事の題材にしています。</p>",
      "<h2>できること</h2>",
      "<ul><li>記事の検索と、カテゴリでの絞り込み</li><li>管理画面からの記事の作成・編集・削除</li><li>見出しやコードブロックを使える本文エディタ</li><li>カテゴリの管理</li></ul>",
      "<h2>しくみ</h2>",
      "<p>画面は Next.js、データは Prisma を通してデータベースに保存しています。画面とデータのあいだは自作の Web API でつないでいて、その設計で考えたことを個別の記事にまとめています。</p>",
      '<p>サイトの構成と使っている技術は <a href="/about">About</a> にまとめています。</p>',
    ],
  },
  {
    title: "一覧 API は配列のまま返し、総件数はヘッダに載せる",
    cover: "total-count.svg",
    createdAt: "2026-11-13T20:30:00+09:00",
    categories: ["Web API", "Next.js"],
    content: [
      "<p>記事一覧にページ送りを付けるには、表示中の記事とは別に「全部で何件あるか」が必要です。このブログの <code>GET /api/posts</code> は、ボディを記事の配列のままにして、総件数をレスポンスヘッダで返しています。</p>",
      "<h2>ボディを包む方法との比較</h2>",
      "<p>よくあるのは <code>{ items, total }</code> のようなオブジェクトで包む形です。ただ、それだと件数が要らない呼び出し側も、毎回 <code>items</code> を取り出すことになります。</p>",
      "<p>ヘッダに載せる方法は WordPress の REST API でも使われています（<code>X-WP-Total</code>）。ここでは次の2つを返します。</p>",
      "<ul><li><code>X-Total-Count</code>: 条件に一致した記事の総数</li><li><code>X-Total-Pages</code>: 総ページ数</li></ul>",
      "<h2>実装</h2>",
      codeBlock(`
const where = postWhere(query);
const [rows, total] = await Promise.all([
  prisma.post.findMany({ where, orderBy, skip, take }),
  prisma.post.count({ where }),
]);
return NextResponse.json(rows.map(toPostSummary), {
  headers: { "X-Total-Count": String(total) },
});`),
      "<p>絞り込み条件の <code>where</code> を <code>findMany</code> と <code>count</code> で共有するのが要点です。別々に組み立てると、一覧と件数が食い違う原因になります。</p>",
      "<h2>受け取る側</h2>",
      '<p>ヘッダは <code>res.json()</code> では読めません。フェッチ関数の中で <code>res.headers.get("X-Total-Count")</code> を読み、配列と件数をひとつのオブジェクトにまとめてから画面に渡しています。</p>',
    ],
  },
  {
    title: "記事の更新でカテゴリを付け替える: deleteMany と create",
    cover: "relations.svg",
    createdAt: "2026-11-20T22:10:00+09:00",
    categories: ["Prisma"],
    content: [
      "<p>記事とカテゴリは多対多の関係なので、あいだに中間テーブル <code>PostCategory</code> があります。記事を更新するときは、本文だけでなく「どのカテゴリに属するか」も入れ替える必要があります。</p>",
      "<h2>差分を取らずに、全部外して付け直す</h2>",
      "<p>追加されたカテゴリと外されたカテゴリを比べて、差分だけ更新する方法もあります。ただ、1つの記事に付くカテゴリは多くても数個です。いったん全部外して、送られてきた ID で作り直すほうが単純で、間違いも起きにくくなります。</p>",
      codeBlock(`
await prisma.post.update({
  where: { id },
  data: {
    title,
    content,
    coverImageURL,
    categories: {
      deleteMany: {},
      create: categoryIds.map((categoryId) => ({ categoryId })),
    },
  },
});`),
      "<h2>途中で失敗したらどうなるか</h2>",
      "<p>ネストした書き込みは、Prisma が1つのトランザクションとして実行します。記事本体の更新、古い関連の削除、新しい関連の作成のどれかが失敗すれば、全部が取り消されます。「カテゴリだけ消えて、記事は古いまま」という中途半端な状態にはなりません。</p>",
      "<h2>削除のとき</h2>",
      "<p>記事を削除するときは、中間テーブルの行を自分で消す必要はありません。スキーマで <code>onDelete: Cascade</code> を指定しているので、記事やカテゴリを消すと、それを指している関連の行も一緒に消えます。</p>",
    ],
  },
  {
    title: "存在しない ID に 500 を返さない",
    cover: "status-codes.svg",
    createdAt: "2026-11-27T19:45:00+09:00",
    updatedAt: "2026-12-06T10:20:00+09:00",
    categories: ["Web API", "Prisma"],
    content: [
      "<p>存在しない記事を更新・削除しようとしたとき、処理全体を <code>try / catch</code> で囲んだだけだと 500 Internal Server Error を返してしまいます。500 は「サーバ側の不具合」を表すコードなので、呼び出し側の指定が間違っているだけの場面には合いません。</p>",
      "<h2>このブログでの使い分け</h2>",
      "<ul><li><strong>400</strong>: JSON として読めない、必須項目が無い、文字数が範囲外など、リクエストの内容に問題がある</li><li><strong>404</strong>: 指定された ID の記事やカテゴリが存在しない</li><li><strong>409</strong>: 同じ名前のカテゴリが既にある</li><li><strong>500</strong>: 上のどれでもない、想定していない失敗</li></ul>",
      "<h2>Prisma のエラーコードから判定する</h2>",
      "<p>更新や削除の前に <code>findUnique</code> で存在確認をする方法もありますが、問い合わせが1回増えます。Prisma は失敗の種類をエラーコードで教えてくれるので、それをステータスコードに対応させています。</p>",
      codeBlock(`
if (error instanceof Prisma.PrismaClientKnownRequestError) {
  if (error.code === "P2025" && messages.notFound) {
    return NextResponse.json({ error: messages.notFound }, { status: 404 });
  }
  if (error.code === "P2002" && messages.conflict) {
    return NextResponse.json({ error: messages.conflict }, { status: 409 });
  }
}`),
      "<p><code>P2025</code> は対象の行が見つからなかったとき、<code>P2002</code> は一意制約に違反したときのコードです。</p>",
      "<h2>画面側の利点</h2>",
      "<p>ステータスコードが分かれていると、画面はそれを見て分岐できます。404 なら「見つかりません」の表示に切り替え、400 なら該当する入力欄の下にメッセージを出す、という具合です。</p>",
    ],
  },
  {
    title: "HTML を保存するブログのサニタイズは、保存時と表示時の二度行う",
    cover: "sanitize.svg",
    createdAt: "2026-12-04T21:15:00+09:00",
    categories: ["セキュリティ"],
    content: [
      "<p>このブログの本文は HTML として保存しています。見出しやリスト、コードブロックをそのまま表現できる反面、<code>&lt;script&gt;</code> やイベント属性が紛れ込むと、記事を開いた人のブラウザで任意のスクリプトが動いてしまいます（XSS）。</p>",
      "<h2>許可リスト方式</h2>",
      "<p>「危険なタグを取り除く」のではなく、「使ってよいタグと属性だけを残す」方式にしています。取り除く対象を数え上げる方式は、数え漏れがあるとそこから破られるからです。</p>",
      codeBlock(`
DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ["p", "h2", "h3", "ul", "ol", "li", "a", "img", "pre", "code"],
  ALLOWED_ATTR: ["href", "target", "rel", "src", "alt", "title"],
});`),
      "<p>URL も <code>http(s):</code> やサイト内パスに限定し、<code>javascript:</code> で始まるリンクは通しません。</p>",
      "<h2>なぜ二度行うのか</h2>",
      "<ol><li><strong>保存時（API）</strong>: データベースに危険な HTML を入れない。管理画面を通さずに API を直接呼ばれても、同じ処理を通る。</li><li><strong>表示時（画面）</strong>: <code>dangerouslySetInnerHTML</code> に渡す直前にもう一度通す。過去に保存されたデータや、別の経路で入ったデータも安全に表示できる。</li></ol>",
      "<p>普段はどちらか片方だけでも問題になりません。片方の設定を誤ったときに、もう片方が受け止めます。</p>",
      "<blockquote><p>React の <code>dangerouslySetInnerHTML</code> 自体には、サニタイズの機能はありません。</p></blockquote>",
    ],
  },
  {
    title: "フォームと API で同じ zod スキーマを使う",
    cover: "shared-schema.svg",
    createdAt: "2026-12-08T20:00:00+09:00",
    categories: ["TypeScript", "React"],
    content: [
      "<p>入力チェックは、画面とサーバの両方に必要です。画面側のチェックは入力中にすぐ間違いを知らせるため、サーバ側のチェックは画面を通さないリクエストからデータを守るためにあります。</p>",
      "<p>困るのは、同じ規則を2か所に書くと、片方だけ直して食い違うことです。このブログでは規則を zod のスキーマとして1か所に書き、両方から読み込んでいます。</p>",
      codeBlock(`
export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(16),
});`),
      "<h2>画面側</h2>",
      "<p>React Hook Form に <code>zodResolver(schema)</code> を渡すと、入力のたびにスキーマで検証され、エラーメッセージを項目ごとに取り出せます。</p>",
      "<h2>サーバ側</h2>",
      "<p>Route Handler では <code>schema.safeParse(body)</code> の結果を見て、失敗なら 400 と項目ごとのメッセージを返します。</p>",
      codeBlock(`
const result = schema.safeParse(body);
if (!result.success) {
  throw new HttpError(400, "入力内容を確認してください", toFieldErrors(result.error));
}`),
      "<h2>型も同じ場所から作る</h2>",
      "<p><code>z.output&lt;typeof schema&gt;</code> でスキーマから型を取り出せるので、「検証を通ったデータの型」を別に手書きする必要がありません。規則を変えれば、型も一緒に変わります。</p>",
    ],
  },
  {
    title: "削除したあと、どこまで再取得するか",
    cover: "revalidate.svg",
    createdAt: "2026-12-11T22:40:00+09:00",
    categories: ["React"],
    content: [
      "<p>管理画面で記事を削除したら、一覧からその行が消えてほしい。<code>useSWR</code> はキー（URL）ごとに取得結果を覚えているので、サーバのデータを変えたあとは「どのキーを取り直すか」を伝える必要があります。</p>",
      "<h2>影響する範囲は思ったより広い</h2>",
      "<p>記事を1件消すと、変わるのは記事一覧だけではありません。</p>",
      "<ul><li>検索やカテゴリで絞り込んだ一覧と、2ページ目以降の一覧</li><li>カテゴリ一覧に出している投稿数</li><li>ダッシュボードの集計</li></ul>",
      "<p>これらを個別に指定すると、画面を増やすたびに指定漏れが起きます。</p>",
      "<h2>条件で指定する</h2>",
      "<p><code>mutate</code> には、キーの代わりに関数を渡せます。このブログのデータはすべて <code>/api/</code> から取っているので、書き込みのあとは次の1行で、表示中のデータをまとめて取り直しています。</p>",
      codeBlock(`
mutate((key) => typeof key === "string" && key.startsWith("/api/"));`),
      "<p>実際に通信が走るのは、いま画面に出ているキーだけです。規模が大きくなって無駄な通信が気になりだしたら、そのとき範囲を絞れば足ります。</p>",
    ],
  },
];

// デモを再デプロイしても、記事やカテゴリを共有した URL が変わらないようにする。
const isDemo = process.env.DATABASE_URL === "file:./demo.db";

const main = async () => {
  await prisma.postCategory.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();

  const categoryIds = new Map<string, string>();
  for (const name of CATEGORY_NAMES) {
    const category = await prisma.category.create({
      data: { id: isDemo ? name : undefined, name },
    });
    categoryIds.set(name, category.id);
  }

  for (const post of POSTS) {
    const created = await prisma.post.create({
      data: {
        id: isDemo ? post.cover.replace(/\.svg$/, "") : undefined,
        title: post.title,
        content: sanitizePostHtml(post.content.join("")),
        coverImageURL: `/covers/${post.cover}`,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt ?? post.createdAt),
        categories: {
          create: post.categories.map((name) => ({
            categoryId: categoryIds.get(name)!,
          })),
        },
      },
    });
    console.log(`${created.createdAt.toISOString()}  ${created.title}`);
  }
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
