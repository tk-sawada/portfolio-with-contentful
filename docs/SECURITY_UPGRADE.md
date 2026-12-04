# Security and dependency baseline

基準日: 2026-12-04

## Applied updates

| 対象 | 更新前 | 更新後 |
|---|---|---|
| Node.js | 24.20.0 | 24.23.0 LTS |
| Next.js / eslint-config-next | 16.3.3 | 16.5.0 |
| React / React DOM | 19.2.8 | 19.3.1 |
| Contentful SDK | 11.12.9 | 11.12.10 |
| Jest / jest-environment-jsdom | 30.4.2 / 30.4.1 | 30.5.2 / 30.5.2 |
| @types/node / react / react-dom | 24.13.3 / 19.2.18 / 19.2.5 | 24.19.4 / 19.3.3 / 19.3.0 |

Next.jsは[Active LTSの16系](https://nextjs.org/support-policy)を使用する。ReactにはNode.jsのようなLTSリリース区分がないため、Next.jsのpeer依存範囲内の安定版を使用する。Node.jsの最新LTSは26.14.0だが、[Amplify Hostingの対応ランタイム](https://docs.aws.amazon.com/amplify/hosting/userguide/ssr-supported-features.html)は20/22/24のため、対応するLTS系列の最新24.23.0を選択した。

間接依存も宣言済みの互換範囲で再解決した。主な修正対象は `sharp@0.35.6`、`qs@6.17.1`、`follow-redirects@1.16.3`、`fast-copy@3.1.0`、`source-map-js@1.3.0`、`cross-spawn@7.1.2`、`ws@7.5.14/8.23.1`、`zod@4.6.7`。pnpmは11.24.0を維持する。

## Security fixes

更新前に本番依存から検出された26件は、更新後の `pnpm audit --prod` で0件になった。依存バージョンに対する検出数であり、26件すべてが本アプリで攻撃可能だったという意味ではない。

- Next.jsの画像最適化で発生するSVG関連のRCEとsharp/librsvgの問題を修正する。[GHSA-2464-fhr4-w9xw](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw)はNext.js 16.4.1 / sharp 0.35.5以降で修正済み。本アプリは `next/image` を使用する。
- `next/og`のRCE、typed arrayを返す `use cache` のRCE、画像最適化のSSRF、SSG/ISRのキャッシュ汚染、Server ActionsのDoSなどの修正版を含む。本アプリには `next/og`、`use cache`、独自Server Actionsの利用はない。[next/og](https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j)、[use cache](https://github.com/vercel/next.js/security/advisories/GHSA-673q-mjm6-r5xr)、[SSRF](https://github.com/advisories/GHSA-cjq9-62q9-8jv4)
- Contentful配下の `follow-redirects` の認証ヘッダー漏えい、`qs` / `fast-copy` のDoS、`source-map-js` のイベントループDoSを解消する。[follow-redirects](https://github.com/advisories/GHSA-q3jh-wrc6-jgq8)、[qs](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g)、[fast-copy](https://github.com/advisories/GHSA-jggr-w7fw-pc2j)、[source-map-js](https://github.com/advisories/GHSA-68fv-2mgg-jv7q)
- Node.js 24.23.0には、10月のBrotli RCE（CVE-2026-111497）・DNS/TLS検証の修正と、11月のHTTP/2 DoS・メモリ漏えい、TLS認証検証・プロキシ認証情報漏えい等の修正が含まれる。[10月の修正](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)、[11月の修正](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases)

Node.js本体は `pnpm audit` の対象外。**12月9日以降に24系を含む追加のHIGH修正が予告されている**ため、公開後に再評価する。現時点では未公開の修正であり、今回の更新に含めたとは扱わない。[公式予告](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)

## New features and source compatibility

- [Next.js 16.5](https://nextjs.org/blog/next-16-5)のTurbopack高速化・ディスクキャッシュ整理はビルド側で利用でき、アプリの書き換えは不要。`use cache: remote`の再利用は現行のContentful取得処理では使っていない。実験的な画像safe mode / Go Route Handlersは今回有効にしない。
- [React 19.3](https://react.dev/blog/2026/09/09/react-19-3)のView Transitionsは `app/components/works-cover-slideshow.tsx` の演出を見直す際の候補。ただし既存のopacity切替は継続動作するため、セキュリティ更新に伴う必須移行はない。Fragment refsやTrusted Typesも今回の更新に必須ではない。
- アプリの実装と既存の型・テストを突合し、アプリソースの変更は不要と判断した。Contentful SDKの実データ取得もAmplify上のビルドと公開後の表示で確認した。

## Runtime and dependency policy

- Node.js 24.23.0 LTS と pnpm 11.24.0 を `.nvmrc`、`package.json`、`amplify.yml` で固定する。
- 直接依存は正確なバージョンで宣言し、`pnpm-lock.yaml` を必ずコミットする。
- CI / Amplify は `pnpm install --frozen-lockfile` を使用する。
- 新規公開から24時間未満のパッケージ、信頼レベルが低下したパッケージ、未確認の依存ライフサイクルスクリプトをpnpm設定で拒否する。
- npmレジストリ以外を参照する推移的依存を拒否する。

## Reviewed pnpm policy exceptions

`trustPolicyExclude` は、npmレジストリの署名、SHA-512 integrity、公開リポジトリを確認した正確なバージョンだけに限定する。

- `eslint-import-resolver-typescript@3.10.1`
- `semver@6.3.1`
- `chromium-bidi@157.0.8090-0`: Lighthouse配下のPuppeteer 25.19.0が固定しているバージョン。npm公開鍵による署名検証、配布tarballのSHA-512、公式Puppeteerタグ内の依存宣言を確認した。provenanceがないため、このバージョンだけを例外とする。取得したパッケージにinstall系スクリプトはない。

`allowBuilds: false` は配布署名とスクリプトを確認し、プリビルドされたプラットフォーム別バイナリで読み込み可能なことを確認したバージョンに限定する。

- `sharp@0.35.6`
- `unrs-resolver@1.13.0`
- `@parcel/watcher@2.6.0`: installスクリプトは明示的なソースビルド設定時にnode-gypを起動する。通常の配布済みバイナリを使用するため実行を拒否する。

バージョン更新時は例外を自動で広げず、再レビューする。

## Compatibility constraints

- Next.js 16.5.0のESLintプラグイン群はESLint 10をpeer依存として許可していないため、ESLint 9.39.5を維持する（npm上のdeprecated警告は残る）。
- `typescript-eslint` 8.74.0はTypeScript 7を許可していないため、検証済みのTypeScript 5.9.3を維持する。
- 実行環境がNode.js 24 LTSのため、`@types/node`も最新の24系へ固定する。

これらは上流が対応した時点で再評価する。peer依存警告を無視する設定や強制overrideは使用しない。

## Application security boundaries

- Contentful Space IDとCDA tokenはサーバー環境変数として必須化する。
- 公開サイトURLはHTTPSオリジンに限定する。ローカル検証用のループバックホストのみHTTPを許可する。
- Contentful画像は `images.ctfassets.net/<CTF_SPACE_ID>/` だけを許可する。
- CMS由来の外部リンクはHTTPSに限定し、認証情報付きURLを拒否する。
- CMS由来の色、Instagramハンドル、URLパスセグメントを検証する。
- 本番CSPから `unsafe-eval` を除外する。Next.jsのハイドレーションとインラインstyleのため、`unsafe-inline` は現時点で残す。

## Verification snapshot

| 検証 | 更新前の監査 | 更新後 |
|---|---|---|
| `pnpm audit --prod` | Critical 3 / High 7 / Moderate 15 / Low 1 | 0件 |
| `pnpm audit` | Critical 4 / High 16 / Moderate 21 / Low 1 | Moderate 4件のみ |
| `pnpm install --frozen-lockfile` | — | 成功（供給元・公開後24時間・スクリプト制限を維持） |
| `pnpm peers check` | — | 問題0件 |
| ESLint / TypeScript | — | 成功 |
| Jest | — | 7 suites / 39 tests成功 |
| ネイティブ依存 | — | sharpのWebP生成・リサイズ、unrs-resolver、Parcel watcher読み込み成功（macOS） |
| Next.js本番ビルド | — | 独立した一時コピー・Contentful fixtureで12ページ生成成功 |
| Playwright E2E | — | 同fixtureの本番サーバーで62件成功（PC / Pixel 5） |
| Amplifyビルド・デプロイ | — | 検証ブランチのジョブ1で成功（実Contentful接続） |
| Amplify公開URLのE2E | — | 62件成功、失敗・再試行・スキップなし（PC / Pixel 5、20.9秒） |
| Amplifyの画像最適化 | — | 各端末で実画像5枚の表示、画像応答6件のHTTP 200を確認 |

ローカルのビルド・E2Eは一時コピーの `lib/contentful.ts` だけを検証用データに置き換えて実行した。リポジトリのContentful接続処理は変更していない。fixtureの画像URLは架空のため404となり、実画像の取得成功を意味しない。実データ取得と画像表示は後述のAmplify検証で別途確認した。E2Eはナビゲーション、詳細ページ遷移、404、セキュリティヘッダー、canonical・構造化データ・robots・sitemapを検証した。

### Remaining development-only advisories

全依存の監査は終了コード1となる。残りはJestのテスト探索・カバレッジ処理が使用する開発依存のみで、本番依存の監査には含まれない。

| Advisory | 残るバージョン | 修正版 | 内容 |
|---|---|---|---|
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | minimatch 9.0.9 / 10.2.6 | >=11.0.1 | globパターン展開によるDoS |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | minimatch 9.0.9 / 10.2.6 | >=11.0.8 | escape結果とリテラルの一致判定の差 |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | glob 10.5.0 | >=13.0.7 | AbortSignal後もファイル探索が継続 |
| [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | glob 13.0.7 | >=14.0.6 | ignoreパターンの展開上限不足 |

最新Jest 30.5.2も `glob@^13.0.6` を要求し、`babel-plugin-istanbul@8.0.0 → test-exclude@7.0.2` は `glob@^10.4.1` を要求する。通常の互換更新では修正版に到達しないため、メジャーバージョンを強制overrideしていない。glob/minimatchを上流が更新した時点でJestを再更新する。テストパターンはリポジトリ管理下で、WebリクエストやCMSから渡す処理はない。監査結果を無視する設定は追加しない。

### Amplify verification

2026-12-04に東京リージョンの既存アプリ `d33ng3udlwzbar` へ `security-update-20261204` を接続し、検証URLを公開した。フレームワークは `Next.js - SSR`。検証環境の公開時点では、本番 `main` のコミット `5e84967` とジョブ21を維持した。その後の本番反映は次節に記録する。

- 検証URL: <https://security-update-20261204.d33ng3udlwzbar.amplifyapp.com/>
- デプロイ対象: `e7fa3978770a33068a9c09f166cdfdca709d4085`、ジョブ1。
- BUILD / DEPLOY / VERIFYはすべて `SUCCEED`。実行時間は2026-12-04 08:37–08:41 JST、ビルド約3分42秒、ビルドから検証完了まで約4分4秒。
- ビルドログでNode.js 24.23.0、pnpm 11.24.0、Next.js 16.5.0、コンパイル・静的ページ生成・ビルド完了を確認した。
- アプリ共通の `CTF_SPACE_ID` / `CTF_CDA_ACCESS_TOKEN` を継承し、Contentfulの実データを取得できた。認証情報はローカルへコピーしていない。
- `NEXT_PUBLIC_SITE_URL` だけを検証URLへブランチ単位で上書きした。
- 検証ブランチの自動ビルドは無効。次のデプロイは手動で実行する。アプリのブランチ自動作成も無効のまま。
- 既存アプリのWAFを共有し、新しいアプリ・Web ACL・データベースは作成していない。
- 公開URLに対するE2Eは62件すべて成功した（失敗・再試行・スキップなし、20.9秒）。セキュリティヘッダーと検証URLに対応するcanonical・構造化データ・robots・sitemapも確認した。
- PC / Pixel 5でトップ、作品一覧、作品詳細の実画像を各5枚確認した。各端末で `/_next/image` の画像応答6件がすべてHTTP 200となり、Contentful画像をデコード・表示できた。ブラウザーの未処理実行エラーは0件。

初回のE2E開始時はDEPLOYがまだ完了しておらず、Amplifyの「Welcome」仮ページがHTTP 200を返していたため、ナビゲーション1件と画像確認が失敗した。デプロイ全工程の成功を確認してから再実行した。HTTP 200だけでは初回公開の完了判定に使わない。

Amplify HostingはNode.js 24に対応し、ビルドで使ったメジャーバージョンに対応するSSRランタイムを選ぶ。パッチ番号はAWS管理のため、ビルドの24.23.0固定と実行環境のパッチ適用は区別する。今回の成功は、このアプリと検証した機能でのNext.js 16.5.0の動作確認であり、Amplify上のすべてのNext.js機能を検証したものではない。

### Production deployment

2026-12-04、利用者の本番反映指示に従い、検証済みの変更を `main` へfast-forwardで反映した。

- 本番URL: <https://sawadango.com/>
- デプロイ対象: `dad61be310599c96bc2441aef3b428b1b265e59a`、本番ジョブ22。検証環境で公開した `e7fa397` との差分は検証記録の2ファイルのみで、アプリ・依存・ビルド設定は同一。
- BUILD / DEPLOY / VERIFYはすべて `SUCCEED`。2026-12-04 09:04:15–09:08:53 JST、約4分38秒。
- 本番ビルドログでNode.js 24.23.0、pnpm 11.24.0、Next.js 16.5.0とビルド完了を確認した。
- 本番URLのPlaywright E2Eは62件成功（PC / Pixel 5、23.2秒、失敗・再試行・スキップなし）。画面遷移、404、セキュリティヘッダー、本番URLに対応するcanonical・構造化データ・robots・sitemapを確認した。
- 各端末でトップ・作品一覧・作品詳細の実画像5枚を表示確認。各端末の画像最適化応答6件はすべてHTTP 200、未処理のブラウザー実行エラーは0件。
- 本番のContentful認証情報と `NEXT_PUBLIC_SITE_URL=https://sawadango.com` は既存のAmplify設定を使用した。

本番検証記録の追記は文書のみの変更であり、コミット末尾の `[skip-cd]` で不要な再ビルドを省略する。本番ジョブ22が公開したアプリコードは変更しない。[Amplify Hosting公式手順](https://docs.aws.amazon.com/amplify/hosting/userguide/edit-build-settings.html)
