import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export class DocumentManager {
    private readonly workspaceRoot: string;

    constructor() {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) {
            throw new Error('ワークスペースが開かれていません');
        }
        this.workspaceRoot = workspaceFolders[0].uri.fsPath;
    }

    public async openMonthlyDocument(month: number): Promise<void> {
        const docsDir = path.join(this.workspaceRoot, 'documents');
        const fileName = `${month}月業務報告書.md`;
        const filePath = path.join(docsDir, fileName);

        if (!fs.existsSync(docsDir)) {
            fs.mkdirSync(docsDir, { recursive: true });
        }

        if (!fs.existsSync(filePath)) {
            await this.createFromTemplate(filePath, month);
        }

        const document = await vscode.workspace.openTextDocument(filePath);
        await vscode.window.showTextDocument(document);
    }

    private async createFromTemplate(filePath: string, month: number): Promise<void> {
        // テンプレートを読み込む
        // 拡張機能のインストールディレクトリからのパスを取得するのは少し複雑なので、
        // 今回はシンプルなデフォルトコンテンツを生成します。
        // ※ 本格的な実装では context.extensionUri を使って media/templates などを読み込むべきです。

        const content = `# ${month}月 業務報告書

## 📅 今月の主な業務
- [ ] 
- [ ] 

## 📝 決定事項


## ⚠️ 申し送り事項

`;
        fs.writeFileSync(filePath, content, 'utf8');
    }
}
