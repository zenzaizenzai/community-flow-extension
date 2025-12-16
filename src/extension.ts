import * as vscode from 'vscode';
import { SidebarProvider } from './sidebar/SidebarProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('自治組織タスク管理 拡張機能が起動しました');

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
                vscode.window.showInformationMessage(`保存と記録: ${message}`);
                // TODO: Git コミット実行
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('communityFlow.requestReview', async () => {
            vscode.window.showInformationMessage('確認依頼を送信します');
            // TODO: Pull Request作成処理
        })
    );
}

export function deactivate() { }
