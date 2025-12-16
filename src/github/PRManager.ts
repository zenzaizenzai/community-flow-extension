import { GitHubClient } from './GitHubClient';

export class PRManager {
    constructor(private client: GitHubClient) { }

    /**
     * 新しい作業場（ブランチ）を作成
     */
    async createWorkspace(branchName: string, baseBranch: string = 'main'): Promise<boolean> {
        const octokit = this.client.getOctokit();
        if (!octokit || !this.client.isConfigured()) {
            return false;
        }

        try {
            // ベースブランチの最新コミットSHAを取得
            const { data: ref } = await octokit.git.getRef({
                owner: this.client.getOwner(),
                repo: this.client.getRepo(),
                ref: `heads/${baseBranch}`,
            });

            // 新しいブランチを作成
            await octokit.git.createRef({
                owner: this.client.getOwner(),
                repo: this.client.getRepo(),
                ref: `refs/heads/${branchName}`,
                sha: ref.object.sha,
            });

            return true;
        } catch (error) {
            console.error('作業場の作成に失敗しました:', error);
            return false;
        }
    }

    /**
     * 確認依頼（Pull Request）を作成
     */
    async createReviewRequest(
        title: string,
        branchName: string,
        baseBranch: string = 'main',
        reviewers?: string[]
    ): Promise<string | null> {
        const octokit = this.client.getOctokit();
        if (!octokit || !this.client.isConfigured()) {
            return null;
        }

        try {
            // Pull Requestを作成
            const { data: pr } = await octokit.pulls.create({
                owner: this.client.getOwner(),
                repo: this.client.getRepo(),
                title,
                head: branchName,
                base: baseBranch,
                body: 'このPull Requestは拡張機能から自動作成されました。\n\n確認をお願いします。',
            });

            // レビュー担当者がいれば割り当て
            if (reviewers && reviewers.length > 0) {
                await octokit.pulls.requestReviewers({
                    owner: this.client.getOwner(),
                    repo: this.client.getRepo(),
                    pull_number: pr.number,
                    reviewers,
                });
            }

            return pr.html_url;
        } catch (error) {
            console.error('確認依頼の作成に失敗しました:', error);
            return null;
        }
    }
}
