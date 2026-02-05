import { useState, useMemo, useEffect } from 'react';
import { Plus, ClipboardList, CheckCircle2, Clock } from 'lucide-react';
import { Task, Status, Priority } from '@/types/task';
import { mockTasks } from '@/data/mockTasks';
import { Button } from '@/components/ui/button';
import { SummaryCard } from '@/components/dashboard/SummaryCard';
import { SearchFilters } from '@/components/dashboard/SearchFilters';
import { TaskTable } from '@/components/dashboard/TaskTable';
import { TaskForm } from '@/components/dashboard/TaskForm';
import { toast } from '@/hooks/use-toast';

// Backend API URL - Update this to match your ASP.NET Core API
// Backend is running on: http://localhost:5025
const API_BASE_URL = 'http://localhost:5025';

const Index = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Helper to map backend TaskItem -> UI Task
  const mapBackendTaskToUi = (t: any): Task => {
    const priority: Priority =
      t.priority === 2 ? 'high' : t.priority === 1 ? 'medium' : 'low';

    let status: Status;
    switch ((t.status ?? '').toLowerCase()) {
      case 'new':
        status = 'new';
        break;
      case 'in progress':
      case 'inprogress':
        status = 'in-progress';
        break;
      case 'completed':
        status = 'completed';
        break;
      default:
        status = 'new';
        break;
    }

    return {
      id: t.id.toString(),
      title: t.title,
      description: t.description ?? '',
      priority,
      status,
      assignedTo: t.assignedTo ?? '',
      dueDate: t.dueDate ? new Date(t.dueDate) : new Date(),
      isDeleted: t.isDeleted ?? false,
      createdAt: new Date(), // backend doesn't currently expose CreatedAt
    };
  };

  // Initial load: fetch tasks from backend; fall back to mock data if it fails
  useEffect(() => {
    const loadTasks = async () => {
       // First, test if API is accessible
      try {
        console.log('Testing API connectivity:', `${API_BASE_URL}/api/health`);
        const healthCheck = await fetch(`${API_BASE_URL}/api/health`);
        if (healthCheck.ok) {
          console.log('✅ API is accessible');
        } else {
          console.warn('⚠️ API health check returned:', healthCheck.status);
        }
      } catch (healthErr) {
        console.error('❌ API health check failed:', {
          error: healthErr,
          message: healthErr instanceof Error ? healthErr.message : String(healthErr),
          url: `${API_BASE_URL}/api/health`,
          hint: 'Make sure the backend is running on ' + API_BASE_URL,
        });
      }

      // Then load tasks
      try {
        console.log('Loading tasks from:', `${API_BASE_URL}/api/tasks`);
        const res = await fetch(`${API_BASE_URL}/api/tasks`);
        if (!res.ok) {
          throw new Error(`API error: ${res.status} ${res.statusText}`);
        }
        const data = await res.json();
        setTasks(data.map(mapBackendTaskToUi));
        console.log('✅ Tasks loaded successfully:', data.length);
      } catch (err) {
        console.error('❌ Failed to load tasks from API, using mockTasks.', {
          error: err,
          message: err instanceof Error ? err.message : String(err),
          url: `${API_BASE_URL}/api/tasks`,
        });
        setTasks(mockTasks);
      }
    };

    loadTasks();
  }, []);

  // Filter out soft-deleted tasks and apply filters
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (task.isDeleted) return false;
      if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      return true;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const activeTasks = tasks.filter((t) => !t.isDeleted);
    return {
      total: activeTasks.length,
      completed: activeTasks.filter((t) => t.status === 'completed').length,
      pending: activeTasks.filter((t) => t.status !== 'completed').length,
    };
  }, [tasks]);

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    (async () => {
      try {
        const id = Number(taskId);
        if (!Number.isFinite(id)) throw new Error('Invalid task id');

        const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Delete failed: ${res.status} ${res.statusText}${text ? ` - ${text}` : ''}`);
        }

        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        toast({ title: 'Task deleted', description: 'Task deleted from database.' });
      } catch (err) {
        console.error('Delete task failed', err);
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Failed to delete task.',
          variant: 'destructive' as any,
        });
      }
    })();
  };

  const handleStatusChange = (taskId: string, status: Status) => {
    (async () => {
      const prevTasks = tasks;
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));

      try {
        const id = Number(taskId);
        if (!Number.isFinite(id)) throw new Error('Invalid task id');

        const backendStatus =
          status === 'completed' ? 'Completed' : status === 'in-progress' ? 'In Progress' : 'New';

        const res = await fetch(`${API_BASE_URL}/api/tasks/${id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: backendStatus }),
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Status update failed: ${res.status} ${res.statusText}${text ? ` - ${text}` : ''}`);
        }

        toast({
          title: 'Status updated',
          description: `Saved to database: ${status.replace('-', ' ')}.`,
        });
      } catch (err) {
        console.error('Status update failed', err);
        // revert UI state
        setTasks(prevTasks);
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Failed to update status.',
          variant: 'destructive' as any,
        });
      }
    })();
  };

  const handleFormSubmit = async (values: {
    id?: string;
    title: string;
    description: string;
    priority: Priority;
    status: Status;
    assignedTo: string;
    dueDate: Date;
  }) => {
    if (values.id) {
      // Edit existing task via backend API (persist to DB)
      try {
        const id = Number(values.id);
        if (!Number.isFinite(id)) throw new Error('Invalid task id');

        const requestBody = {
          title: values.title,
          description: values.description || '',
          priority: values.priority === 'high' ? 2 : values.priority === 'medium' ? 1 : 0,
          status:
            values.status === 'completed'
              ? 'Completed'
              : values.status === 'in-progress'
              ? 'In Progress'
              : 'New',
          assignedTo: values.assignedTo || '',
          dueDate: values.dueDate.toISOString(),
        };

        console.log('Updating task:', { url: `${API_BASE_URL}/api/tasks/${id}`, body: requestBody });

        const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Update failed: ${res.status} ${res.statusText}${text ? ` - ${text}` : ''}`);
        }

        const updated = await res.json();
        const updatedUi = mapBackendTaskToUi(updated);

        setTasks((prev) => prev.map((t) => (t.id === values.id ? updatedUi : t)));
        toast({ title: 'Task updated', description: 'Saved to database.' });
      } catch (err) {
        console.error('Failed to update task', err);
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Failed to update task.',
          variant: 'destructive' as any,
        });
      }
    } else {
      // Create new task via backend API
      try {
        const requestBody = {
          title: values.title,
          description: values.description || '',
          // Backend enum: 0 = Low, 1 = Medium, 2 = High
          priority:
            values.priority === 'high'
              ? 2
              : values.priority === 'medium'
              ? 1
              : 0,
          // Backend expects "New" / "In Progress" / "Completed"
          status:
            values.status === 'completed'
              ? 'Completed'
              : values.status === 'in-progress'
              ? 'In Progress'
              : 'New',
          assignedTo: values.assignedTo || '',
          dueDate: values.dueDate.toISOString(),
        };

        console.log('Creating task:', { url: `${API_BASE_URL}/api/tasks`, body: requestBody });

        const response = await fetch(`${API_BASE_URL}/api/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          let errorMessage = `API error: ${response.status}`;
          try {
            const errorData = await response.json();
            if (errorData && typeof errorData === 'object') {
              // Try to extract error message from various possible formats
              errorMessage = errorData.message || errorData.title || errorMessage;
              if (errorData.errors) {
                const validationErrors = Object.values(errorData.errors).flat().join(', ');
                if (validationErrors) {
                  errorMessage = validationErrors;
                }
              }
            }
          } catch {
            // If response is not JSON, use status text
            errorMessage = response.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }

        const created = await response.json();
        const newTask = mapBackendTaskToUi(created);

        setTasks((prev) => [newTask, ...prev]);
        toast({
          title: 'Task created',
          description: 'Your new task has been added.',
        });
      } catch (error) {
        console.error('Failed to create task - Full error details:', {
          error,
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
          name: error instanceof Error ? error.name : undefined,
        });
        
        // Check if it's a network error
        if (error instanceof TypeError && error.message.includes('fetch')) {
          console.error('Network error detected. Check:');
          console.error('1. Is the backend running on', API_BASE_URL, '?');
          console.error('2. Check browser console Network tab for CORS errors');
          console.error('3. Verify CORS is configured in Program.cs');
        }
        
        const errorMessage = error instanceof Error ? error.message : 'Failed to create task. Please try again.';
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive' as any,
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Task Dashboard</h1>
              <p className="text-sm text-muted-foreground">AI-Assisted Task Management System</p>
            </div>
            <Button onClick={handleCreateTask} className="gap-2">
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <SummaryCard
            title="Total Tasks"
            value={stats.total}
            icon={ClipboardList}
            variant="total"
          />
          <SummaryCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircle2}
            variant="completed"
          />
          <SummaryCard
            title="Pending"
            value={stats.pending}
            icon={Clock}
            variant="pending"
          />
        </section>

        {/* Search and Filters */}
        <section className="mb-6">
          <SearchFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
          />
        </section>

        {/* Task Table */}
        <section>
          <TaskTable
            tasks={filteredTasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
          />
        </section>
      </main>

      {/* Task Form Modal */}
      <TaskForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        task={editingTask}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};

export default Index;
