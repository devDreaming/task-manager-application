import { useState, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import { useCategories } from '../hooks/useCategories';
import TopBar from '../components/layout/TopBar';
import KanbanBoard from '../components/kanban/KanbanBoard';
import TaskForm from '../components/tasks/TaskForm';
import TaskEditForm from '../components/tasks/TaskEditForm';
import Modal from '../components/ui/Modal';

export default function DashboardPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');
  const [filterCategoryId, setFilterCategoryId] = useState(null);
  const { data, isLoading } = useTasks(filterCategoryId ? { category_id: filterCategoryId } : {});
  const { data: catData } = useCategories();
  const updateTask = useUpdateTask();
  const queryClient = useQueryClient();

  const tasks = data?.tasks || [];
  const categories = catData?.categories || [];

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done' || t.status === 'archive').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    return { total, done, inProgress };
  }, [tasks]);

  const progressSteps = 10;
  const completedSteps = stats.total > 0
    ? Math.round((stats.done / stats.total) * progressSteps)
    : 0;

  const handleAddCard = (status) => {
    setDefaultStatus(status || 'todo');
    setShowCreateModal(true);
  };

  const queryParams = filterCategoryId ? { category_id: filterCategoryId } : {};

  const handleMoveTask = useCallback((taskId, newStatus) => {
    // Optimistic update — immediately move the card in the UI
    queryClient.setQueryData(['tasks', queryParams], (old) => {
      if (!old?.tasks) return old;
      return {
        ...old,
        tasks: old.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus || t.status } : t
        ),
      };
    });

    // Then persist to the server
    updateTask.mutate({ id: taskId, status: newStatus });
  }, [queryClient, updateTask, queryParams]);

  return (
    <div className="flex h-screen">

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onAddTask={() => handleAddCard('todo')} />

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6">
          {/* Progress tracker */}
          <div className="bg-glass-card border border-glass-border rounded-2xl px-8 py-6 mb-6 relative">
            <div className="absolute right-0 top-0 bottom-0 w-2/5 opacity-10 bg-gradient-to-br from-transparent via-transparent to-accent-purple rounded-2xl" />
            <div className="text-lg font-bold mb-4 relative z-10">Task Progress</div>
            <div className="flex items-center gap-1 relative z-10">
              {Array.from({ length: progressSteps }, (_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full flex-1 transition-all ${
                    i < completedSteps
                      ? 'bg-accent-cyan'
                      : i === completedSteps
                        ? 'bg-gradient-to-r from-accent-cyan to-white/10'
                        : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-6 mt-3 relative z-10">
              <div className="text-xs text-text-secondary">
                <strong className="text-text-primary font-semibold">{stats.total}</strong> Total
              </div>
              <div className="text-xs text-text-secondary">
                <strong className="text-text-primary font-semibold">{stats.done}</strong> Completed
              </div>
              <div className="text-xs text-text-secondary">
                <strong className="text-text-primary font-semibold">{stats.inProgress}</strong> In Progress
              </div>
            </div>
          </div>

          {/* Category filter */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs text-text-muted font-medium uppercase tracking-wider">Filter:</span>
              <button
                onClick={() => setFilterCategoryId(null)}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                  !filterCategoryId
                    ? 'bg-accent-purple/20 border-accent-purple/50 text-text-primary'
                    : 'bg-transparent border-glass-border text-text-secondary hover:bg-white/[0.06]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategoryId(filterCategoryId === cat.id ? null : cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                    filterCategoryId === cat.id
                      ? 'bg-accent-purple/20 border-accent-purple/50 text-text-primary'
                      : 'bg-transparent border-glass-border text-text-secondary hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          <KanbanBoard
            tasks={tasks}
            isLoading={isLoading}
            onAddCard={handleAddCard}
            onEditTask={setEditingTask}
            onMoveTask={handleMoveTask}
          />
        </div>
      </div>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Task">
        <TaskForm defaultStatus={defaultStatus} onSuccess={() => setShowCreateModal(false)} />
      </Modal>

      <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title="Edit Task">
        {editingTask && (
          <TaskEditForm key={editingTask.id} task={editingTask} onSuccess={() => setEditingTask(null)} />
        )}
      </Modal>
    </div>
  );
}
