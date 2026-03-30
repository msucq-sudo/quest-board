# Quest Board

自己投資をクエストとして管理する静的Webアプリです。  
トップページは `[index.html](/index.html)`、達成済みページは `[archive.html](/archive.html)` です。

## 公開仕様

- 静的サイトとしてそのままホスティングできます
- ビルドコマンドは不要です
- 公開ディレクトリはリポジトリ直下です
- データは各ユーザーのブラウザ `localStorage` に保存されます
- ログイン共有や端末間同期はありません

## ローカル確認

静的ファイルなので、そのままブラウザで開くか、簡易サーバーで確認できます。

## Netlify で公開

1. このフォルダを Git リポジトリとして GitHub などに push する
2. Netlify で `Add new site` → `Import an existing project`
3. Git リポジトリを接続する
4. Build command は空欄、Publish directory は `.` にする
5. デプロイ後に発行された URL で公開完了

`netlify.toml` を含めているので、基本設定はそのまま使えます。

## Cloudflare Pages で公開

1. このフォルダを GitHub などに push する
2. Cloudflare Pages で `Create a project` → Git リポジトリを接続する
3. Framework preset は `None`
4. Build command は空欄
5. Build output directory は `.` にする
6. デプロイ後に発行された URL で公開完了

## 公開時の注意

- クエストや達成履歴は閲覧者ごとのブラウザに保存されます
- 別ブラウザ、別端末ではデータは引き継がれません
- 公開URLは共有できますが、進捗データ自体は他人と共有されません
