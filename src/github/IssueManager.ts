import { GitHubClient } from './GitHubClient';
import { Task } from '../models/Task';

export class IssueManager {
    constructor(private client: GitHubClient) { }

    async fetchIssues(): Promise<Task[]> {
        const octokit = this.client.getOctokit();
        if (!octokit || !this.client.isConfigured()) {
            return [];
        }

        try {
            const { data: issues } = await octokit.issues.listForRepo({
                owner: this.client.getOwner(),
                repo: this.client.getRepo(),
                state: 'open',
                per_page: 100,
            });

            return issues
                .filter((issue) => !issue.pull_request) // Pull Requestを除外
                .map((issue) => this.convertToTask(issue));
        } catch (error) {
            console.error('Issueの取得に失敗しました:', error);
            return [];
        }
    }

    private convertToTask(issue: any): Task {
        // 期限を取得（milestone または ラベルから）
        let dueDate: Date | undefined;

        if (issue.milestone && issue.milestone.due_on) {
            dueDate = new Date(issue.milestone.due_on);
        }

        // 担当者名を取得
        const assignee = issue.assignee ? issue.assignee.login : '未割当';

        // 月を計算（期限がある場合）
        const month = dueDate ? dueDate.getMonth() + 1 : undefined;

        return {
            id: issue.number.toString(),
            title: issue.title,
            dueDate,
            assignee,
            month,
            url: issue.html_url,
        };
    }

    public groupByMonth(tasks: Task[]): Map<number, Task[]> {
        const grouped = new Map<number, Task[]>();

        // 1-12月のキーを初期化
        for (let i = 1; i <= 12; i++) {
            grouped.set(i, []);
        }

        // タスクを月ごとにグループ化
        tasks.forEach((task) => {
            if (task.month) {
                const monthTasks = grouped.get(task.month) || [];
                monthTasks.push(task);
                grouped.set(task.month, monthTasks);
            }
        });

        return grouped;
    }
}
