# 自治組織向け 年間業務フロー型 文書・タスク管理システム

VS Code拡張機能として動作する、自治組織（PTA、公民館、町内会など）向けのタスク管理システムです。

## 特徴

- 📅 **年間カレンダービュー**: 1月〜12月の業務を一覧表示
- 📝 **GitHubと連携**: Issue（課題）を期限付きタスクとして表示
- 🔄 **専門用語を排除**: GitHub用語を使わない、わかりやすい日本語UI
- 👥 **引き継ぎ簡単**: 担当者が変わっても業務フローが明確

## セットアップ

### 1. VS Codeに拡張機能をインストール

このプロジェクトをVS Codeで開き、F5キーを押してデバッグモードで起動します。

### 2. GitHub設定

1. VS Codeの設定を開く（Ctrl+,）
2. 「自治組織タスク管理」で検索
3. 以下の項目を設定：
   - **GitHub アクセストークン**: GitHubのPersonal Access Tokenを入力
   - **リポジトリのオーナー名**: 例 `zenzaizenzai`
   - **リポジトリ名**: 例 `community-flow-extension`

### GitHub Personal Access Token の取得方法

1. GitHubにログイン
2. Settings > Developer settings > Personal access tokens > Tokens (classic)
3. 「Generate new token」をクリック
4. 以下の権限を付与:
   - `repo` (フルアクセス)
   - `read:user`
5. トークンをコピーして、VS Codeの設定に貼り付け

### 3. タスク（Issue）の作成

GitHubリポジトリで新しいIssueを作成し、Milestoneに期限を設定します。

**例:**
- タイトル: 「予算書の提出」
- Milestone: 期限を2月28日に設定
- Assignee: 担当者を割り当て

## 使い方

### 年間カレンダーを表示

1. VS Codeの左サイドバーにある「📅」アイコンをクリック
2. 年間カレンダーが表示されます
3. 各月に該当するタスクが自動的に表示されます

### タスクをクリック

タスクカードをクリックすると、GitHubの該当Issueがブラウザで開きます。

### 文書を編集（開発中）

「📄 ○月の書類を開く」ボタンから、テンプレートを基に文書編集を開始できます（実装予定）。

## 開発

### ビルド

```bash
npm install
npm run compile
```

### デバッグ

F5キーを押すと、新しいVS Codeウィンドウが開き、拡張機能がロードされます。

## UI用語について

この拡張機能では、GitHub の専門用語を使わず、誰でも理解できる日本語を使用しています:

| GitHub用語 | この拡張機能 |
|-----------|------------|
| Commit | 保存と記録 |
| Branch | 作業場 |
| Pull Request | 確認依頼 |
| Merge | 反映 |
| Reviewer | 確認者 |

## ライセンス

MIT
