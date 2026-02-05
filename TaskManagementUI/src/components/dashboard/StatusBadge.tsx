import { Badge } from '@/components/ui/badge';
import { Status } from '@/types/task';

interface StatusBadgeProps {
  status: Status;
}

const statusConfig = {
  new: {
    label: 'New',
    className: 'bg-status-new/10 text-status-new hover:bg-status-new/20 border-status-new/20',
  },
  'in-progress': {
    label: 'In Progress',
    className: 'bg-status-in-progress/10 text-status-in-progress hover:bg-status-in-progress/20 border-status-in-progress/20',
  },
  completed: {
    label: 'Completed',
    className: 'bg-status-completed/10 text-status-completed hover:bg-status-completed/20 border-status-completed/20',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge variant="outline" className={`font-medium ${config.className}`}>
      {config.label}
    </Badge>
  );
}
