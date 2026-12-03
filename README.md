# Photography Portfolio

Next.js + Contentful で構築した写真家向けポートフォリオサイト。

## Tech Stack

| 項目 | 内容 |
|---|---|
| Runtime | Node.js 24.23.0 LTS (Amplify対応の24系) |
| Framework | Next.js 16.5.0 (App Router / Active LTS) |
| UI | React / React DOM 19.3.1 |
| Language | TypeScript 5.9.3 |
| Styling | Tailwind CSS 4.3.3 |
| CMS | Contentful CDA (`contentful` 11.12.10) |
| Package Manager | pnpm 11.24.0 |

## ページ構成

| URL | ページ |
|---|---|
| `/` | トップ — 最新 Works スライドショー + News 一覧 |
| `/works` | Works 一覧 |
| `/works/[slug]` | Works 詳細（写真ギャラリー） |
| `/news` | News 一覧 |
| `/news/[id]` | News 詳細 |
| `/biography` | Biography |
| `/about` | About |

## Contentful Content Model

### works
| フィールド | 型 | 必須 |
|---|---|---|
| title | Symbol | ✓ |
| slug | Symbol | ✓ |
| date | Date | |
| photos | Array\<AssetLink\> | |

### biography
| フィールド | 型 | 必須 |
|---|---|---|
| date | Date | ✓ |
| content | Symbol | ✓ |

### news
| フィールド | 型 | 必須 |
|---|---|---|
| registrationDate | Date | ✓ |
| newsTitle | Symbol | ✓ |
| content | RichText | ✓ |
| url | Symbol | |

### about
| フィールド | 型 | 必須 | ローカライズ |
|---|---|---|---|
| name | Symbol | ✓ | ✓ |
| instagram | Symbol | | |
| color | Symbol | | |
| description | Symbol | | |

> `color` フィールドには6桁の HEX カラーコード（例: `#493759`）を入力するとヘッダーのアクセントカラーに反映されます。
> `name` フィールドは `ja-JP` / `en-US` でローカライズ対応しています。

## セットアップ

### 1. 依存パッケージのインストール

```bash
nvm use
corepack enable
corepack prepare pnpm@11.24.0 --activate
pnpm install --frozen-lockfile
```

### 2. 環境変数の設定

`.env.example` をコピーして `.env.local` を作成し、Contentful の認証情報を設定します。

```bash
cp .env.example .env.local
```

Contentful の Space ID と Content Delivery API Access Token は
**Settings > API keys** から取得できます。

### 3. 開発サーバーの起動

```bash
pnpm dev
```

[http://localhost:3000](http://localhost:3000) で確認できます。

## ビルド & デプロイ

```bash
pnpm build
pnpm start
```

AWS Amplify へのデプロイ手順は [`docs/DEPLOY_AWS.md`](docs/DEPLOY_AWS.md) を参照してください。依存関係とセキュリティ設定の基準は [`docs/SECURITY_UPGRADE.md`](docs/SECURITY_UPGRADE.md) に記録しています。

## 多言語対応

ブラウザーの `navigator.language` をもとに表示言語を自動判定します。

- 日本語ブラウザ → `ja-JP` ロケールのコンテンツを表示
- それ以外 → `en-US` ロケールのコンテンツを表示（未入力の場合は `ja-JP` にフォールバック）

対応箇所: ヘッダーの作家名、ブラウザタブのタイトル、Works 詳細ページの写真タイトル・説明

## デザインポリシー

- フォント: UI・タイトル類は `Geist Mono`、本文は `Geist Sans`
- カラー: モノクロ (`zinc` スケール) + About の `color` フィールドによるアクセント
- ダークモード: OS 設定に連動（Tailwind CSS の `dark:` プレフィックス）
