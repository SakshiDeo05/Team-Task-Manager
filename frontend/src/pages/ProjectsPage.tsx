import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Users, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '@/services/project.service';
import { userService } from '@/services/user.service';
import { useAuthStore } from '@/store/authStore';
import { Modal } from '@/components/ui/Modal';
import { ProjectForm } from '@/components/projects/ProjectForm';
import { PageLoader } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { getErrorMessage } from '@/services/api';

export function ProjectsPage() {
  const [showModal, setShowModal] = useState(false);
  const isAdmin = useAuthStore((s) => s.isAdmin());
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getAll().then((r) => r.data.data),
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll().then((r) => r.data.data),
    enabled: showModal,
  });

  const createMutation = useMutation({
    mutationFn: projectService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created!');
      setShowModal(false);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="mt-1 text-gray-500">Manage your team projects</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Project
          </button>
        )}
      </div>

      {projects && projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="card group transition hover:shadow-card-hover hover:border-brand-200 dark:hover:border-brand-800"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                  <FolderKanban className="h-5 w-5" />
                </div>
              </div>
              <h3 className="mt-4 font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                {project.name}
              </h3>
              {project.description && (
                <p className="mt-2 line-clamp-2 text-sm text-gray-500">{project.description}</p>
              )}
              <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {project.members.length} members
                </span>
                <span className="flex items-center gap-1">
                  <CheckSquare className="h-3.5 w-3.5" />
                  {project._count?.tasks || 0} tasks
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description={isAdmin ? 'Create your first project to get started' : 'You have not been assigned to any projects'}
          action={
            isAdmin ? (
              <button onClick={() => setShowModal(true)} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create Project
              </button>
            ) : undefined
          }
        />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Project">
        <ProjectForm
          users={users}
          onSubmit={(data) => createMutation.mutate(data)}
          onCancel={() => setShowModal(false)}
          isLoading={createMutation.isPending}
        />
      </Modal>
    </div>
  );
}
