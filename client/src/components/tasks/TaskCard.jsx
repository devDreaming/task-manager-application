import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const PRIORITY_COLORS = {
  high: 'bg-priority-high',
  medium: 'bg-priority-medium',
  low: 'bg-priority-low',
};

function getPriorityBars(priority) {
  const color = PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;
  const count = priority === 'high' ? 2 : 1;
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className={`h-1 w-8 rounded-sm ${color}`} />
  ));
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const days = Math.ceil((date - now) / (1000 * 60 * 60 * 24));

  const formatted = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

  if (days < 0 || days <= 3) {
    return { formatted, tagClass: 'bg-red-500/20 text-red-300', dotClass: 'bg-red-500' };
  }
  return { formatted, tagClass: 'bg-green-500/20 text-green-300', dotClass: 'bg-green-500' };
}

// Static card content used both in normal render and drag overlay
export function TaskCardContent({ task }) {
  const dateInfo = formatDate(task.due_date);

  return (
    <>
      <div className="flex gap-1.5 mb-2.5">
        {getPriorityBars(task.priority)}
      </div>
      <div className={`text-sm font-semibold text-text-primary mb-1 ${task.status === 'done' || task.status === 'archive' ? 'line-through opacity-50' : ''}`}>
        {task.title}
      </div>
      {task.description && (
        <div className="text-xs text-text-secondary leading-relaxed line-clamp-2 mb-2.5">
          {task.description}
        </div>
      )}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-1.5 flex-wrap">
          {dateInfo && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[11px] font-semibold ${dateInfo.tagClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${dateInfo.dotClass}`} />
              {dateInfo.formatted}
            </span>
          )}
          {task.categories && task.categories.map((cat) => (
            <span key={cat.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] bg-glass-bg text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
              {cat.name}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

export default function TaskCard({ task, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-glass-card border border-glass-border rounded-xl p-3.5 cursor-grab transition-all hover:bg-[rgba(40,40,80,0.8)] hover:border-white/15 ${isDragging ? 'opacity-30' : ''}`}
      onClick={() => !isDragging && onClick?.(task)}
      {...attributes}
      {...listeners}
    >
      <TaskCardContent task={task} />
    </div>
  );
}
