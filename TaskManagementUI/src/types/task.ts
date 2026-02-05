export type Priority = 'high' | 'medium' | 'low';
export type Status = 'new' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignedTo: string;
  dueDate: Date;
  isDeleted: boolean;
  createdAt: Date;
}
