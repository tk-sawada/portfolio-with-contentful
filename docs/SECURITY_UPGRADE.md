# Security and dependency baseline

基準日: 2026-08-28

## Runtime and dependency policy

- Node.js 24.20.0 LTS と pnpm 11.24.0 を `.nvmrc`、`package.json`、`amplify.yml` で固定する。
- 直接依存は正確なバージョンで宣言し、`pnpm-lock.yaml` を必ずコミットする。
- CI / Amplify は `pnpm install --frozen-lockfile` を使用する。
- 新規公開から24時間未満のパッケージ、信頼レベルが低下したパッケージ、未確認の依存ライフサイクルスクリプトをpnpm設定で拒否する。
- npmレジストリ以外を参照する推移的依存を拒否する。

## Reviewed pnpm policy exceptions

`trustPolicyExclude` は、npmレジストリの署名、SHA-512 integrity、公開リポジトリを確認した正確なバージョンだけに限定する。

- `eslint-import-resolver-typescript@3.10.1`
- `semver@6.3.1`

`allowBuilds: false` は配布署名とスクリプトを確認し、プリビルドされたプラットフォーム別バイナリで読み込み可能なことを確認したバージョンに限定する。

- `sharp@0.35.4`
- `unrs-resolver@1.12.2`

バージョン更新時は例外を自動で広げず、再レビューする。

## Compatibility constraints

- Next.js 16.3.3のESLintプラグイン群はESLint 10をpeer依存として許可していないため、最新互換版のESLint 9.39.5を使用する。
- `typescript-eslint` 8.68.0はTypeScript 7を許可していないため、最新互換版のTypeScript 5.9.3を使用する。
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

- `pnpm audit --prod`: known vulnerabilities 0
- `pnpm audit`: known vulnerabilities 0
- `pnpm peers check`: issues 0
- ESLint: pass
- TypeScript: pass
- Jest: 27 tests pass

本番ビルド、E2E、Amplify検証ブランチ、Contentful Webhookの確認は次工程で実施する。
