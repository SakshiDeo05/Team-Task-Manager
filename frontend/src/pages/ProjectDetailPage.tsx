import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  UserPlus,
  UserMinus,
  LayoutGrid,
  List,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '@/services/project.service';
import { taskService } from '@/services/task.service';
import { userService } from '@/services/user.service';
import { useAuthStore } from '@/store/authStore';
import { Modal } from '@/components/ui/Modal';
import { ProjectForm } from '@/components/projects/ProjectForm';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskCard } from '@/components/tasks/TaskCard';
import { PageLoader } from '@/components/ui/Spinner';
import { getErrorMessage } from '@/services/api';
import { Task, TaskStatus, User } from '@/types';
import { cn } from '@/utils/cn';
import { statusLabel } from '@/utils/format';

const columns: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'COMPLETED'];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAdmin } = useAuthStore();

  const [editProject, setEditProject] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [selectedUserId, setSelectedUserId] = useState('');

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getById(id!).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: allUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll().then((r) => r.data.data),
    enabled: showAddMember,
  });

  const isProjectAdmin =
    isAdmin() ||
    project?.ownerId === user?.id ||
    project?.members.some((m) => m.userId === user?.id && m.role === 'ADMIN');

  const members: User[] =
    project?.members.map((m) => m.user as User) || [];

  const updateProjectMutation = useMutation({
    mutationFn: (data: { name?: string; description?: string | null }) =>
      projectService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Project updated');
      setEditProject(false);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => projectService.delete(id!),
    onSuccess: () => {
      toast.success('Project deleted');
      navigate('/projects');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: Parameters<typeof taskService.create>[0]) =>
      taskService.create({ ...data, projectId: id! }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Task created');
      setShowTaskModal(false);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: Partial<Task> }) =>
      taskService.update(taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Task updated');
      setEditingTask(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: taskService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Task deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const addMemberMutation = useMutation({
    mutationFn: (userId: string) => projectService.addMember(id!, { userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Member added');
      setShowAddMember(false);
      setSelectedUserId('');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId: string) => projectService.removeMember(id!, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Member removed');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const handleStatusChange = (task: Task, newStatus: TaskStatus) => {
    const canUpdate =
      isProjectAdmin || task.assigneeId === user?.id;
    if (!canUpdate) {
      toast.error('You can only update your assigned tasks');
      return;
    }
    updateTaskMutation.mutate({ taskId: task.id, data: { status: newStatus } });
  };

  if (isLoading) return <PageLoader />;
  if (!project) return <p>Project not found</p>;

  const tasks = project.tasks || [];
  const existingMemberIds = project.members.map((m) => m.userId);
  const availableUsers = allUsers?.filter((u) => !existingMemberIds.includes(u.id)) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/projects"
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-gray-500">{project.description}</p>
          )}
        </div>
        {isProjectAdmin && (
          <div className="flex gap-2">
            <button onClick={() => setEditProject(true)} className="btn-secondary py-2">
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                if (confirm('Delete this project?')) deleteProjectMutation.mutate();
              }}
              className="btn-danger py-2"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="card lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Members</h3>
            {isProjectAdmin && (
              <button onClick={() => setShowAddMember(true)} className="rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">
                <UserPlus className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="space-y-2">
            {project.members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800"
              >
                <div>
                  <p className="text-sm font-medium">{m.user.name}</p>
                  <p className="text-xs text-gray-500">{m.role}</p>
                </div>
                {isProjectAdmin && m.userId !== project.ownerId && (
                  <button
                    onClick={() => removeMemberMutation.mutate(m.userId)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">Tasks</h3>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setViewMode('board')}
                  className={cn(
                    'rounded-l-lg p-2',
                    viewMode === 'board' ? 'bg-brand-50 text-brand-600' : 'hover:bg-gray-50'
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'rounded-r-lg p-2',
                    viewMode === 'list' ? 'bg-brand-50 text-brand-600' : 'hover:bg-gray-50'
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              {isProjectAdmin && (
                <button onClick={() => setShowTaskModal(true)} className="btn-primary py-2">
                  <Plus className="h-4 w-4" />
                  Add Task
                </button>
              )}
            </div>
          </div>

          {viewMode === 'board' ? (
            <div className="grid gap-4 md:grid-cols-3">
              {columns.map((status) => (
                <div
                  key={status}
                  className="rounded-xl bg-gray-50/80 p-3 dark:bg-gray-900/50"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const taskId = e.dataTransfer.getData('taskId');
                    const task = tasks.find((t) => t.id === taskId);
                    if (task) handleStatusChange(task, status);
                  }}
                >
                  <h4 className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                    {statusLabel[status]} ({tasks.filter((t) => t.status === status).length})
                  </h4>
                  <div className="space-y-2">
                    {tasks
                      .filter((t) => t.status === status)
                      .map((task) => (
                        <div
                          key={task.id}
                          draggable={isProjectAdmin || task.assigneeId === user?.id}
                          onDragStart={(e) => e.dataTransfer.setData('taskId', task.id)}
                          onClick={() => setEditingTask(task)}
                        >
                          <TaskCard task={task} />
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onClick={() => setEditingTask(task)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={editProject} onClose={() => setEditProject(false)} title="Edit Project">
        <ProjectForm
          project={project}
          onSubmit={(data) => updateProjectMutation.mutate(data)}
          onCancel={() => setEditProject(false)}
          isLoading={updateProjectMutation.isPending}
        />
      </Modal>

      <Modal
        isOpen={showTaskModal || !!editingTask}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        title={editingTask ? 'Edit Task' : 'Create Task'}
      >
        <TaskForm
          task={editingTask || undefined}
          members={members}
          canEditAll={isProjectAdmin}
          onSubmit={(data) => {
            if (editingTask) {
              updateTaskMutation.mutate({ taskId: editingTask.id, data });
            } else {
              createTaskMutation.mutate({ ...data, projectId: id! });
            }
          }}
          onCancel={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
          isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
        />
        {editingTask && isProjectAdmin && (
          <button
            onClick={() => {
              if (confirm('Delete this task?')) {
                deleteTaskMutation.mutate(editingTask.id);
                setEditingTask(null);
              }
            }}
            className="btn-danger mt-4 w-full"
          >
            Delete Task
          </button>
        )}
      </Modal>

      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member">
        <div className="space-y-4">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="input-field"
          >
            <option value="">Select a user</option>
            {availableUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
          <button
            onClick={() => selectedUserId && addMemberMutation.mutate(selectedUserId)}
            disabled={!selectedUserId || addMemberMutation.isPending}
            className="btn-primary w-full"
          >
            Add Member
          </button>
        </div>
      </Modal>
    </div>
  );
}
