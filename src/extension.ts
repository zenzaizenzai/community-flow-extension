import * as vscode from 'vscode';
import { SidebarProvider } from './sidebar/SidebarProvider';
import { GitOperations } from './git/GitOperations';
import { PRManager } from './github/PRManager';
import { GitHubClient } from './github/GitHubClient';

export function activate(context: vscode.ExtensionContext) {
    vscode.window.showInformationMessage('自治組織タスク管理拡張機能：起動中...');
    console.log('自治組織タスク管理 拡張機能が起動しました');

    const gitOps = new GitOperations();
    const githubClient = new GitHubClient();
    const prManager = new PRManager(githubClient);

    // サイドバープロバイダーの登録
    const sidebarProvider = new SidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            'communityFlowCalendar',
            sidebarProvider
        )
    );

    // コマンドの登録
    context.subscriptions.push(
        vscode.commands.registerCommand('communityFlow.refresh', () => {
            sidebarProvider.refresh();
            vscode.window.showInformationMessage('カレンダーを更新しました');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('communityFlow.saveAndRecord', async () => {
            // Git コミット処理
            const message = await vscode.window.showInputBox({
                prompt: '変更内容を記録します。メモを入力してください',
                placeHolder: '例: 書類を更新しました'
            });

            if (message) {
                try {
                    await gitOps.commit(message);
                    vscode.window.showInformationMessage(`保存と記録が完了しました: ${message}`);
                } catch (e: any) {
                    vscode.window.showErrorMessage(`保存と記録に失敗しました: ${e.message}`);
                }
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('communityFlow.requestReview', async () => {
            const branchName = gitOps.getBranchName();
            if (!branchName || branchName === 'main' || branchName === 'master') {
                // 通常、featureブランチで作業していることを想定
                const proceed = await vscode.window.showWarningMessage(
                    `現在の作業場は '${branchName}' です。このまま確認依頼を出しますか？`,
                    'はい', 'キャンセル'
                );
                if (proceed !== 'はい') return;
            }

            try {
                // Confirm
                const title = await vscode.window.showInputBox({
                    prompt: '確認依頼のタイトルを入力してください',
                    placeHolder: `例: ${branchName} の更新`
                });

                if (!title) return;

                vscode.window.withProgress({
                    location: vscode.ProgressLocation.Notification,
                    title: "確認依頼を作成しています...",
                    cancellable: false
                }, async (progress) => {
                    // 1. Push
                    progress.report({ message: "作業内容をアップロード中..." });
                    await gitOps.push();

                    // 2. PR
                    progress.report({ message: "確認依頼を送信中..." });
                    const prUrl = await prManager.createReviewRequest(title, branchName!);

                    if (prUrl) {
                        const action = await vscode.window.showInformationMessage(
                            '確認依頼を作成しました！',
                            'ブラウザで開く'
                        );
                        if (action === 'ブラウザで開く') {
                            vscode.env.openExternal(vscode.Uri.parse(prUrl));
                        }
                    } else {
                        vscode.window.showErrorMessage('確認依頼の作成に失敗しました（設定を確認してください）');
                    }
                });

            } catch (e: any) {
                vscode.window.showErrorMessage(`エラーが発生しました: ${e.message}`);
            }
        })
    );
}

export function deactivate() { }

