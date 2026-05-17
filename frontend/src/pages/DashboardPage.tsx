import { useQuery } from '@tanstack/react-query';
import {
  FolderKanban,
  CheckSquare,
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { dashboardService } from '@/services/dashboard.service';
import { StatCard } from '@/components/dashboard/StatCard';
import { PageLoader } from '@/components/ui/Spinner';
import { formatDate, formatRelative, statusLabel } from '@/utils/format';
import { Link } from 'react-router-dom';

const STATUS_COLORS = ['#94a3b8', '#3b82f6', '#22c55e'];

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getStats().then((r) => r.data.data),
  });

  if (isLoading) return <PageLoader />;

  const stats = data!;

  const statusChartData = stats.tasksByStatus.map((s) => ({
    name: statusLabel[s.status],
    value: s.count,
  }));

  const priorityChartData = stats.tasksByPriority.map((p) => ({
    name: p.priority,
    count: p.count,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-gray-500">Overview of your team&apos;s progress</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Projects" value={stats.totalProjects} icon={FolderKanban} color="brand" />
        <StatCard title="Total Tasks" value={stats.totalTasks} icon={CheckSquare} color="blue" />
        <StatCard
          title="Completed"
          value={stats.completedTasks}
          icon={CheckCircle2}
          color="green"
        />
        <StatCard title="Pending" value={stats.pendingTasks} icon={Clock} color="amber" />
        <StatCard title="Overdue" value={stats.overdueTasks} icon={AlertTriangle} color="red" />
        <StatCard title="My Tasks" value={stats.myTasks} icon={User} color="brand" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Tasks by Status</h3>
          {statusChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusChartData.map((_, i) => (
                    <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-sm text-gray-500">No task data yet</p>
          )}
        </div>

        <div className="card">
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Tasks by Priority</h3>
          {priorityChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={priorityChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-sm text-gray-500">No task data yet</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">My Assigned Tasks</h3>
          {stats.myAssignedTasks.length > 0 ? (
            <div className="space-y-3">
              {stats.myAssignedTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/projects/${task.project.id}`}
                  className="block rounded-lg border border-gray-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/50 dark:border-gray-800 dark:hover:border-brand-800 dark:hover:bg-brand-900/20"
                >
                  <p className="font-medium text-gray-900 dark:text-white">{task.title}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                    <span>{task.project.name}</span>
                    {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No assigned tasks</p>
          )}
        </div>

        <div className="card">
          <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
          {stats.recentActivity.length > 0 ? (
            <div className="space-y-3">
              {stats.recentActivity.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-800"
                >
                  <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">
                      <span className="font-medium">{log.user.name}</span>{' '}
                      {log.details || log.action.replace(/_/g, ' ').toLowerCase()}
                    </p>
                    <p className="text-xs text-gray-500">{formatRelative(log.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}
