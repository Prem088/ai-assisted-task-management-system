import { Badge } from '@/components/ui/badge';
import { Priority } from '@/types/task';

interface PriorityBadgeProps {
  priority: Priority;
}

const priorityConfig = {
  high: {
    label: 'High',
    className: 'bg-priority-high/10 text-priority-high hover:bg-priority-high/20 border-priority-high/20',
  },
  medium: {
    label: 'Medium',
    className: 'bg-priority-medium/10 text-priority-medium hover:bg-priority-medium/20 border-priority-medium/20',
  },
  low: {
    label: 'Low',
    className: 'bg-priority-low/10 text-priority-low hover:bg-priority-low/20 border-priority-low/20',
  },
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  return (
    <Badge variant="outline" className={`font-medium ${config.className}`}>
      {config.label}
    </Badge>
  );
}
