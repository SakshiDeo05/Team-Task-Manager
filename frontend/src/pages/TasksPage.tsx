import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';
import { taskService } from '@/services/task.service';
import { projectService } from '@/services/project.service';
import { TaskCard } from '@/components/tasks/TaskCard';
import { PageLoader } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { TaskPriority, TaskStatus } from '@/types';
import { Link } from 'react-router-dom';

export function TasksPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [projectId, setProjectId] = useState('');
  const [page, setPage] = useState(1);

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getAll().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', { search, status, priority, projectId, page }],
    queryFn: () =>
      taskService
        .getAll({
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
          projectId: projectId || undefined,
          page,
          limit: 12,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        })
        .then((r) => r.data.data),
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>
        <p className="mt-1 text-gray-500">View and filter all your tasks</p>
      </div>

      <div className="card">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                setPage(1);
              }}
              className="input-field w-auto min-w-[140px]"
            >
              <option value="">All Projects</option>
              {projects?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as TaskStatus | '');
                setPage(1);
              }}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="">All Status</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value as TaskPriority | '');
                setPage(1);
              }}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {data && data.tasks.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.tasks.map((task) => (
              <Link key={task.id} to={`/projects/${task.projectId}`}>
                <TaskCard task={task} showProject />
              </Link>
            ))}
          </div>
          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary py-2"
              >
                Previous
              </button>
              <span className="text-sm text-gray-500">
                Page {page} of {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="btn-secondary py-2"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={Filter}
          title="No tasks found"
          description="Try adjusting your filters or create tasks in a project"
        />
      )}
    </div>
  );
}
