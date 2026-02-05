import { format } from 'date-fns';
import { Pencil, Trash2, Sparkles } from 'lucide-react';
import { Task, Status } from '@/types/task';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

interface TaskTableProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Status) => void;
}

export function TaskTable({ tasks, onEdit, onDelete, onStatusChange }: TaskTableProps) {

  // Generate task summary
  const handleSummarize = async (taskId: string) => {
    try {
      const res = await fetch(
        `http://localhost:5025/api/tasks/${taskId}/summary`
      );

      if (!res.ok) {
        throw new Error('Failed to summarize task');
      }

      const data = await res.json();

      alert(`${data.summaryLine1}\n${data.summaryLine2}`);
    } catch (error) {
      console.error(error);
      alert('Could not generate task summary');
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Title</TableHead>
            <TableHead className="font-semibold">Priority</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Assigned To</TableHead>
            <TableHead className="font-semibold">Due Date</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                No tasks found. Create your first task!
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow key={task.id} className="group hover:bg-muted/30 transition-colors">
                <TableCell className="font-medium max-w-xs truncate">{task.title}</TableCell>
                <TableCell>
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell>
                  <Select
                    value={task.status}
                    onValueChange={(value) => onStatusChange(task.id, value as Status)}
                  >
                    <SelectTrigger className="w-32 h-8 border-0 bg-transparent hover:bg-muted/50">
                      <StatusBadge status={task.status} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={task.status}>
                        {task.status === 'new'
                          ? 'New'
                          : task.status === 'in-progress'
                          ? 'In Progress'
                          : 'Completed'}
                      </SelectItem>
                      {task.status === 'new' && <SelectItem value="in-progress">In Progress</SelectItem>}
                      {task.status === 'in-progress' && <SelectItem value="completed">Completed</SelectItem>}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-muted-foreground">{task.assignedTo}</TableCell>
                <TableCell className="text-muted-foreground">
                  {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSummarize(task.id)}
                      className="h-8 w-8 p-0 hover:bg-secondary/20"
                    >
                      <Sparkles className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(task)}
                      className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(task.id)}
                      className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
