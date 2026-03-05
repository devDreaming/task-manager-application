import { useMemo, useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import KanbanColumn from './KanbanColumn';
import TaskCard, { TaskCardContent } from '../tasks/TaskCard';
import Spinner from '../ui/Spinner';

const COLUMNS = [
  { key: 'backlog', title: 'Backlog', status: 'backlog' },
  { key: 'todo', title: 'To Do', status: 'todo' },
  { key: 'in-progress', title: 'In Progress', status: 'in-progress' },
  { key: 'done', title: 'Completed', status: 'done' },
  { key: 'archive', title: 'Archive', status: 'archive' },
];

// Map column keys to the status value the API expects
const STATUS_MAP = {
  backlog: 'backlog',
  todo: 'todo',
  'in-progress': 'in-progress',
  done: 'done',
  archive: 'archive',
};

export default function KanbanBoard({ tasks, isLoading, onAddCard, onEditTask, onMoveTask }) {
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const grouped = useMemo(() => {
    if (!tasks) return {};
    const map = { backlog: [], todo: [], 'in-progress': [], done: [], archive: [] };
    tasks.forEach((task) => {
      const key = task.status && map[task.status] ? task.status : 'backlog';
      if (map[key]) {
        map[key].push(task);
      } else {
        map.backlog.push(task);
      }
    });
    return map;
  }, [tasks]);

  // Find which column a task belongs to
  const findColumn = useCallback((taskId) => {
    for (const col of COLUMNS) {
      if ((grouped[col.key] || []).some((t) => t.id === taskId)) {
        return col.key;
      }
    }
    return null;
  }, [grouped]);

  const handleDragStart = useCallback((event) => {
    const { active } = event;
    const task = active.data.current?.task;
    if (task) setActiveTask(task);
  }, []);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id;
    const sourceColumn = findColumn(taskId);

    // Determine destination column — could be dropping on a column or on another task
    let destColumn = null;
    if (COLUMNS.some((c) => c.key === over.id)) {
      destColumn = over.id;
    } else {
      destColumn = findColumn(over.id);
    }

    if (!destColumn || sourceColumn === destColumn) return;

    const newStatus = STATUS_MAP[destColumn];
    onMoveTask?.(taskId, newStatus);
  }, [findColumn, onMoveTask]);

  if (isLoading) return <Spinner />;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 min-h-0 pb-4 overflow-x-auto snap-x snap-mandatory md:snap-none scroll-smooth">
        {COLUMNS.map((col) => {
          const columnTasks = grouped[col.key] || [];
          const taskIds = columnTasks.map((t) => t.id);

          return (
            <KanbanColumn
              key={col.key}
              id={col.key}
              title={col.title}
              count={columnTasks.length}
              taskIds={taskIds}
              onAddCard={col.key !== 'archive' ? () => onAddCard?.(col.status) : undefined}
            >
              {columnTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="text-[13px] text-text-secondary">No tasks</div>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onClick={onEditTask} />
                ))
              )}
            </KanbanColumn>
          );
        })}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask && (
          <div className="bg-glass-card border border-accent-purple/40 rounded-xl p-3.5 w-[256px] shadow-[0_20px_40px_rgba(0,0,0,0.5)] rotate-[2deg]">
            <TaskCardContent task={activeTask} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
