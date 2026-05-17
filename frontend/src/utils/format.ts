import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns';
import { TaskPriority, TaskStatus } from '@/types';

export const formatDate = (date: string | null | undefined) => {
  if (!date) return '—';
  return format(parseISO(date), 'MMM d, yyyy');
};

export const formatRelative = (date: string) => {
  return formatDistanceToNow(parseISO(date), { addSuffix: true });
};

export const isOverdue = (dueDate: string | null | undefined, status: TaskStatus) => {
  if (!dueDate || status === 'COMPLETED') return false;
  return isPast(parseISO(dueDate));
};

export const statusLabel: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const priorityLabel: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export const statusColors: Record<TaskStatus, string> = {
  TODO: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
};

export const priorityColors: Record<TaskPriority, string> = {
  LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  URGENT: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};
