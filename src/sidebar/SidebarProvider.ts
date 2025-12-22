import * as vscode from 'vscode';
import { GitHubClient } from '../github/GitHubClient';
import { IssueManager } from '../github/IssueManager';
import { Task } from '../models/Task';
import { DocumentManager } from '../utils/DocumentManager';

export class SidebarProvider implements vscode.WebviewViewProvider {
    _view?: vscode.WebviewView;
    _doc?: vscode.TextDocument;
    private githubClient: GitHubClient;
    private issueManager: IssueManager;
    private documentManager?: DocumentManager;

    constructor(private readonly _extensionUri: vscode.Uri) {
        this.githubClient = new GitHubClient();
        this.issueManager = new IssueManager(this.githubClient);

        // DocumentManagerの初期化はtry-catchで行う（ワークスペースがない場合のエラーハンドリング）
        try {
            this.documentManager = new DocumentManager();
        } catch (e) {
            console.error(e);
        }
    }

    public resolveWebviewView(webviewView: vscode.WebviewView) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri],
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Webviewからのメッセージを受信
        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'openDocument': {
                    if (data.value) {
                        // "5月の書類" -> 5 を抽出
                        const match = data.value.match(/(\d+)月/);
                        if (match && this.documentManager) {
                            const month = parseInt(match[1]);
                            await this.documentManager.openMonthlyDocument(month);
                            vscode.window.showInformationMessage(`${month}月の書類を開きました`);
                        } else {
                            vscode.window.showErrorMessage('書類を開けませんでした。ワークスペースが開かれているか確認してください。');
                        }
                    }
                    break;
                }
                case 'taskClick': {
                    const url = data.url;
                    if (url) {
                        vscode.env.openExternal(vscode.Uri.parse(url));
                    }
                    break;
                }
                case 'refresh': {
                    this.refresh();
                    break;
                }
            }
        });

        // 初回ロード
        this._loadTasks();
    }

    public refresh() {
        this.githubClient.refresh();
        this._loadTasks();
    }

    private async _loadTasks() {
        if (!this._view) {
            return;
        }

        // GitHub APIからタスクを取得
        const tasks = await this.issueManager.fetchIssues();
        const groupedTasks = this.issueManager.groupByMonth(tasks);

        // Webviewを更新
        this._view.webview.html = this._getHtmlForWebview(this._view.webview, groupedTasks);
    }

    private _getHtmlForWebview(webview: vscode.Webview, tasksMap?: Map<number, Task[]>) {
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'media', 'styles.css')
        );

        // 月ごとのデータ作成
        const months = [];
        for (let month = 1; month <= 12; month++) {
            const monthTasks = tasksMap?.get(month) || [];
            months.push({
                month,
                name: `${month}月`,
                tasks: monthTasks.map(t => ({
                    title: t.title,
                    dueDate: t.dueDate ? this._formatDate(t.dueDate) : '期限未設定',
                    assignee: t.assignee,
                    url: t.url,
                })),
            });
        }

        const isConfigured = this.githubClient.isConfigured();

        return `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="${styleUri}" rel="stylesheet">
    <title>年間カレンダー</title>
    <style>
        body {
            padding: 0;
            margin: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
        }
        .calendar-container {
            padding: 12px;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
        }
        .refresh-btn {
            display: inline-block;
            padding: 6px 12px;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-top: 8px;
        }
        .refresh-btn:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .warning {
            background-color: var(--vscode-inputValidation-warningBackground);
            color: var(--vscode-inputValidation-warningForeground);
            border: 1px solid var(--vscode-inputValidation-warningBorder);
            padding: 12px;
            border-radius: 4px;
            margin-bottom: 16px;
        }
        .month-section {
            margin-bottom: 24px;
            border: 1px solid var(--vscode-panel-border);
            border-radius: 8px;
            padding: 12px;
            background-color: var(--vscode-editor-background);
        }
        .month-header {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 12px;
            color: var(--vscode-textLink-foreground);
            border-bottom: 2px solid var(--vscode-textLink-foreground);
            padding-bottom: 6px;
        }
        .task-card {
            background-color: var(--vscode-sideBar-background);
            border: 1px solid var(--vscode-widget-border);
            border-radius: 6px;
            padding: 10px;
            margin-bottom: 8px;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .task-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
        .task-title {
            font-weight: bold;
            margin-bottom: 4px;
        }
        .task-meta {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
        }
        .no-tasks {
            color: var(--vscode-descriptionForeground);
            font-style: italic;
            font-size: 14px;
        }
        .document-link {
            display: inline-block;
            margin-top: 8px;
            padding: 6px 12px;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border-radius: 4px;
            text-decoration: none;
            cursor: pointer;
            font-size: 13px;
        }
        .document-link:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
    </style>
</head>
<body>
    <div class="calendar-container">
        <div class="header">
            <h2>📅 年間業務カレンダー</h2>
            <button class="refresh-btn" onclick="refreshCalendar()">🔄 更新</button>
        </div>
        
        ${!isConfigured
                ? `<div class="warning">
            ⚠️ GitHub設定が未完了です。
            <br>設定 &gt; 拡張機能 &gt; 自治組織タスク管理 から設定してください。
        </div>`
                : ''
            }
        
        ${months
                .map(
                    (m) => `
            <div class="month-section">
                <div class="month-header">${m.name}</div>
                ${m.tasks.length > 0
                            ? m.tasks
                                .map(
                                    (task) => `
                    <div class="task-card" onclick="taskClick('${task.title}', '${task.url}')">
                        <div class="task-title">${task.title}</div>
                        <div class="task-meta">
                            📅 期限: ${task.dueDate} | 👤 担当: ${task.assignee}
                        </div>
                    </div>
                `
                                )
                                .join('')
                            : '<div class="no-tasks">この月にタスクはありません</div>'
                        }
                <a class="document-link" onclick="openDocument('${m.name}')">
                    📄 ${m.name}の書類を開く
                </a>
            </div>
        `
                )
                .join('')}
    </div>

    <script>
        const vscode = acquireVsCodeApi();

        function taskClick(taskTitle, url) {
            vscode.postMessage({
                type: 'taskClick',
                value: taskTitle,
                url: url
            });
        }

        function openDocument(docName) {
            vscode.postMessage({
                type: 'openDocument',
                value: docName
            });
        }

        function refreshCalendar() {
            vscode.postMessage({
                type: 'refresh'
            });
        }
    </script>
</body>
</html>`;
    }

    private _formatDate(date: Date): string {
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
}
