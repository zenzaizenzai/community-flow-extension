import * as vscode from 'vscode';

export class GitOperations {
    private gitApi: any;

    constructor() {
        const extension = vscode.extensions.getExtension('vscode.git');
        if (extension) {
            this.gitApi = extension.exports.getAPI(1);
        }
    }

    private getRepository() {
        if (!this.gitApi) {
            console.error('Git extension not found');
            return null;
        }
        if (this.gitApi.repositories.length > 0) {
            return this.gitApi.repositories[0];
        }
        console.warn('No git repositories found');
        return null; // No repository found
    }

    public async commit(message: string): Promise<void> {
        const repo = this.getRepository();
        if (repo) {
            // Stage all changes
            // Note: In typical vscode git api, you can't easily 'add .' without a list of resources.
            // But we can try to commit all if we want, or better: warn user to stage?
            // "Save and Record" should probably stage all changes in the focused workspace.
            
            // For simplicity in this demo, we assume the user has changes.
            // Using the git command line via the repo object is sometimes possible via internal APIs but discouraged. 
            // The safest 'programmatic' commit of *all* files is:
            const changes = [
                 ...repo.state.workingTreeChanges,
                 ...repo.state.indexChanges,
                 ...repo.state.mergeChanges
            ];
            
            if (changes.length === 0) {
                 vscode.window.showInformationMessage('変更がありません');
                 return;
            }

            // Stage everything that is tracked or untracked
            // Actually, `repo.add([])` stages everything? No.
            // We'll trust the user has staged, OR we can try to stage specific files.
            // Let's rely on standard practice: The user clicks "Save and Record". We should stage all modifications.
            await vscode.commands.executeCommand('git.stageAll');
            
            await repo.commit(message);
        } else {
            throw new Error('Gitリポジトリが見つかりません');
        }
    }

    public async push(): Promise<void> {
        const repo = this.getRepository();
        if (repo) {
            await repo.push();
        } else {
             throw new Error('Gitリポジトリが見つかりません');
        }
    }

    public getBranchName(): string | null {
        const repo = this.getRepository();
        if (repo && repo.state.HEAD) {
            return repo.state.HEAD.name; // e.g. "main"
        }
        return null;
    }
}
