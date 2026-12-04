# AWS Amplify デプロイ手順書

## 概要

本プロジェクトは Next.js 16 の Static Generation（SSG）を中心に構成されています。
AWS Amplify の **Amplify Hosting** を使ってデプロイします。

---

## 前提条件

| 項目 | 要件 |
|---|---|
| AWS アカウント | 作成済みであること |
| GitHub リポジトリ | コードがプッシュ済みであること |
| Contentful | Space ID・CDA Access Token を取得済みであること |
| Node.js | 24.23.0 LTS |
| パッケージマネージャー | pnpm 11.24.0 |

---

## 手順

### ステップ 1: リポジトリを GitHub にプッシュ

ローカルのコードを GitHub リポジトリにプッシュします。

```bash
git add .
git commit -m "ready for deployment"
git push origin main
```

`.env.local` は `.gitignore` に含まれていることを確認してください（シークレット情報をコミットしないため）。

```bash
# .gitignore に以下が含まれているか確認
cat .gitignore | grep .env
```

---

### ステップ 2: Amplify アプリを作成

1. [AWS マネジメントコンソール](https://console.aws.amazon.com/) にサインイン
2. 上部検索バーで **「Amplify」** を検索して開く
3. **「Create new app」** をクリック
4. **「GitHub」** を選択して「Next」
5. GitHub アカウントを認証し、対象リポジトリを選択
6. ブランチ: **`main`** を選択して「Next」

---

### ステップ 3: ビルド設定

Amplify が自動検出したビルド設定を以下の内容に修正します。
「Edit YML file」から直接編集するか、以下の内容で `amplify.yml` をリポジトリルートに作成します。

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - nvm install 24.23.0
        - nvm use 24.23.0
        - corepack enable
        - corepack prepare pnpm@11.24.0 --activate
        - node --version
        - pnpm --version
        - pnpm install --frozen-lockfile
    build:
      commands:
        - pnpm build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

---

### ステップ 4: 環境変数の設定

Amplify コンソールの「Environment variables」セクションで以下を設定します。

| キー | 値 | 説明 |
|---|---|---|
| `CTF_SPACE_ID` | `xxxxxxxx` | Contentful Space ID |
| `CTF_CDA_ACCESS_TOKEN` | `xxxxxxxx` | Contentful CDA Access Token |
| `NEXT_PUBLIC_SITE_URL` | `https://xxxxxx.amplifyapp.com` | デプロイ後の URL（OGP に使用） |

> **注意**: `NEXT_PUBLIC_SITE_URL` はHTTPSのオリジンのみを設定します。パス、クエリ、認証情報は含めないでください。カスタムドメインを使う場合はそちらの URL に更新します。

---

### ステップ 5: デプロイ実行

1. 「Save and deploy」をクリック
2. Amplify コンソールのビルドログを確認
3. ビルドが成功すると `https://xxxxxx.amplifyapp.com` でアクセス可能になります

---

### ステップ 6: デプロイ後の動作確認

デプロイが完了したら、テスト手順書（`docs/TEST_GUIDE.md`）に従って確認を実施します。

#### 6-1. 疎通確認

```bash
BASE=https://xxxxxx.amplifyapp.com
for path in "/" "/works" "/news" "/biography" "/about"; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "${BASE}${path}")
  echo "${STATUS}  ${path}"
done
```

#### 6-2. セキュリティヘッダー確認

```bash
curl -s -I https://xxxxxx.amplifyapp.com/ \
  | grep -iE "x-frame-options|x-content-type-options|referrer-policy|content-security-policy|strict-transport-security|cross-origin-opener-policy|cross-origin-resource-policy"
```

#### 6-3. E2E テスト

```bash
PLAYWRIGHT_BASE_URL=https://xxxxxx.amplifyapp.com pnpm test:e2e
```

#### 6-4. パフォーマンス計測

```bash
pnpm perf:psi https://xxxxxx.amplifyapp.com
```

---

### ステップ 7: カスタムドメインの設定（任意）

独自ドメインを使う場合は以下を実施します。

1. Amplify コンソール左メニュー「App settings」→「Custom domains」
2. 「Add domain」をクリック
3. ドメイン名を入力し、「Configure domain」
4. 表示された CNAME レコードをドメインレジストラに登録
5. SSL 証明書が自動で発行されます（通常 10〜30 分）
6. 完了後、`NEXT_PUBLIC_SITE_URL` 環境変数をカスタムドメインの URL に更新して再デプロイ

---

## 継続的デプロイ（CD）

`main` ブランチへのプッシュで自動的に再デプロイが実行されます。
設定は Amplify コンソール「App settings」→「Repository settings」で変更できます。

### 依存更新の検証

2026-12-04に、東京リージョンの既存アプリ `d33ng3udlwzbar` へ検証ブランチ `security-update-20261204` を接続しました。検証URLは <https://security-update-20261204.d33ng3udlwzbar.amplifyapp.com/> です。コミット `e7fa397` のジョブ1はビルド・デプロイ・検証がすべて成功しました。

同日09:08 JSTに、本番 `main` のコミット `dad61be3` をジョブ22で公開しました。本番URL <https://sawadango.com/> でE2E 62件とContentful実画像の表示を確認済みです。検証環境との差分は検証記録のみで、アプリ・依存・ビルド設定は同一です。

- Contentfulの認証情報はAmplifyの環境変数を使用します。ローカルへコピーする必要はありません。
- 検証ブランチの `NEXT_PUBLIC_SITE_URL` は、その検証URLへ上書き済みです。canonical、robots、sitemapもそのURLを前提に検証します。
- 検証ブランチの自動ビルドは無効です。GitHubへプッシュするだけでは公開内容は変わりません。更新を再検証するときはAmplifyコンソールから手動でビルド・デプロイしてください。
- 既存アプリとWAFを共有しています。新しいアプリやWeb ACLは作成していません。
- ビルドログでNode.js、pnpm、Next.jsのバージョンとコミットIDを確認し、上記の疎通・ヘッダー・E2Eに加えてContentful画像の表示を確認します。
- 初回公開時はAmplifyの仮ページもHTTP 200を返します。BUILD / DEPLOY / VERIFYのすべてが成功し、実際のアプリが表示されることを確認してからE2Eを実行してください。
- Amplify Hostingはビルド時のNode.jsのメジャーバージョンに対応するマネージド実行環境を使用します。`nvm`で固定するのはビルド環境であり、SSR実行環境のパッチ番号を固定する設定ではありません。

Node.js 26は最新LTSですが、[Amplify Hostingの対応ランタイム](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-supported-features.html)に合わせて24系を使用します。更新内容・残存する開発依存の監査指摘は [`SECURITY_UPGRADE.md`](SECURITY_UPGRADE.md) を参照してください。

検証結果を文書だけに追記する場合は、コミットメッセージ末尾の `[skip-cd]` で不要な再ビルドを省略できます。アプリ・依存・ビルド設定の変更には使用せず、通常のビルドと公開後検証を実行してください。[Amplify Hosting公式手順](https://docs.aws.amazon.com/amplify/hosting/userguide/edit-build-settings.html)

---

## Contentful の Webhook 設定（コンテンツ更新の自動反映）

Contentful でコンテンツを更新したとき、自動で再ビルドするよう Webhook を設定します。

### Amplify 側: Webhook URL の取得

1. Amplify コンソール「App settings」→「Build settings」
2. 「Create webhook」をクリック
3. 発行された Webhook URL をコピー

### Contentful 側: Webhook の登録

1. Contentful ダッシュボード「Settings」→「Webhooks」
2. 「Add Webhook」をクリック
3. 以下を設定：
   - **Name**: `AWS Amplify Deploy`
   - **URL**: コピーした Amplify Webhook URL
   - **Method**: `POST`
   - **Triggers**: `Publish` / `Unpublish` にチェック
4. 「Save」

以後、Contentful でコンテンツを公開・取り消しすると自動でビルドが走ります。

---

## トラブルシューティング

### ビルドエラー: `pnpm: command not found`

`amplify.yml` の `preBuild` に `corepack enable` が含まれているか確認してください。

### ビルドエラー: `ERR_PNPM_IGNORED_BUILDS`

`pnpm-workspace.yaml` の `allowBuilds` は、監査済みパッケージと正確なバージョンだけを列挙します。新しいバージョンを無条件に許可せず、配布署名・integrity・ライフサイクルスクリプトを確認してから設定とロックファイルを更新してください。

### 警告: `Failed to set up process.env.secrets`

Amplify のブランチ環境変数に3つの必須値が登録されているか確認します。SSM Parameter Storeを明示利用している場合は、`/amplify/<app-id>/<branch>/` 配下のパラメーターとサービスロールの復号権限を確認してください。この警告とは別に、アプリは必須環境変数が欠けているとビルドを停止します。

### ビルドエラー: `CTF_SPACE_ID` が未定義

Amplify コンソールで環境変数が正しく設定されているか確認してください。
ビルドログに `Missing required environment variable` が出ている場合は環境変数の設定漏れです。

### 画像が表示されない

`next.config.ts` の `remotePatterns` の `pathname` に `CTF_SPACE_ID` が含まれています。
Amplify の環境変数に `CTF_SPACE_ID` が設定されていれば自動的に反映されます。

### HSTS ヘッダーが HTTP で返る

`Strict-Transport-Security` は HTTPS 接続にのみ有効です。Amplify はデフォルトで HTTPS を提供するため、本番環境では正常に動作します。ローカルや HTTP 環境では表示されない場合があります。

### デプロイ後も古いコンテンツが表示される

静的生成（SSG）のキャッシュが残っている可能性があります。
Amplify コンソール「Deployments」→「Redeploy this version」で強制再デプロイするか、Contentful の Webhook を設定して自動再ビルドを有効にしてください。
