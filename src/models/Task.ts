export interface Task {
    id: string;
    title: string;
    dueDate?: Date;
    assignee: string;
    month?: number;
    url: string;
}
