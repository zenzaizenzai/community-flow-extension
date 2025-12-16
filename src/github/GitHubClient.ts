import { Octokit } from '@octokit/rest';
import * as vscode from 'vscode';

export class GitHubClient {
    private octokit: Octokit | null = null;
    private owner: string = '';
    private repo: string = '';

    constructor() {
        this.initialize();
    }

    private initialize() {
        const config = vscode.workspace.getConfiguration('communityFlow.github');
        const token = config.get<string>('token');
        this.owner = config.get<string>('owner') || '';
        this.repo = config.get<string>('repo') || '';

        if (token) {
            this.octokit = new Octokit({
                auth: token,
            });
        }
    }

    public isConfigured(): boolean {
        return this.octokit !== null && this.owner !== '' && this.repo !== '';
    }

    public getOctokit(): Octokit | null {
        return this.octokit;
    }

    public getOwner(): string {
        return this.owner;
    }

    public getRepo(): string {
        return this.repo;
    }

    public refresh() {
        this.initialize();
    }
}
