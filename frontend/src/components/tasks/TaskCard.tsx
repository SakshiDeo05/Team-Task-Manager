import { Calendar, User } from 'lucide-react';
import { Task } from '@/types';
import { Badge } from '@/components/ui/Badge';
import {
  formatDate,
  isOverdue,
  priorityColors,
  priorityLabel,
  statusColors,
  statusLabel,
} from '@/utils/format';
import { cn } from '@/utils/cn';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  showProject?: boolean;
}

export function TaskCard({ task, onClick, showProject }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      onClick={onClick}
      className={cn(
        'card cursor-pointer transition hover:shadow-card-hover',
        onClick && 'hover:border-brand-200 dark:hover:border-brand-800'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
        <div className="flex shrink-0 gap-1.5">
          <Badge className={statusColors[task.status]}>{statusLabel[task.status]}</Badge>
          <Badge className={priorityColors[task.priority]}>
            {priorityLabel[task.priority]}
          </Badge>
        </div>
      </div>
      {task.description && (
        <p className="mt-2 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
          {task.description}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
        {showProject && task.project && (
          <span className="rounded-md bg-gray-100 px-2 py-1 dark:bg-gray-800">
            {task.project.name}
          </span>
        )}
        {task.assignee && (
          <span className="flex items-center gap-1">
            <User className="h-3.5 w-3.5" />
            {task.assignee.name}
          </span>
        )}
        {task.dueDate && (
          <span
            className={cn(
              'flex items-center gap-1',
              overdue && 'font-medium text-red-600 dark:text-red-400'
            )}
          >
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(task.dueDate)}
            {overdue && ' (Overdue)'}
          </span>
        )}
      </div>
    </div>
  );
}
