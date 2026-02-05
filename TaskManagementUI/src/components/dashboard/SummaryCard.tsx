import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant: 'total' | 'completed' | 'pending';
}

const variantStyles = {
  total: 'bg-primary/10 text-primary',
  completed: 'bg-status-completed/10 text-status-completed',
  pending: 'bg-status-in-progress/10 text-status-in-progress',
};

export function SummaryCard({ title, value, icon: Icon, variant }: SummaryCardProps) {
  return (
    <Card className="shadow-card hover:shadow-elevated transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${variantStyles[variant]}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
