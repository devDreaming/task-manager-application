import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

export default function KanbanColumn({ id, title, count, taskIds, children, onAddCard }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className={`flex-[0_0_85vw] min-w-[85vw] sm:flex-[0_0_280px] sm:min-w-70 snap-center bg-glass-column border rounded-2xl flex flex-col max-h-[calc(100vh-280px)] transition-colors 
                      ${isOver ? 'border-accent-purple/50 bg-accent-purple/5' : 'border-glass-border'}`}>
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <div>
          <span className="text-[15px] font-bold text-text-primary">{title}</span>
          <span className="text-xs text-text-muted ml-2 font-normal">{count || 0}</span>
        </div>
        <button className="w-7 h-7 rounded-md border-none bg-transparent text-text-muted cursor-pointer flex items-center justify-center transition-all hover:bg-glass-bg-hover hover:text-text-primary">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="8" cy="13" r="1.5" />
          </svg>
        </button>
      </div>

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex-1 overflow-y-auto pt-1 px-3 pb-3 flex flex-col gap-2.5 min-h-15">
          {children}
        </div>
      </SortableContext>

      {onAddCard && (
        <div className="p-3 shrink-0">
          <button
            onClick={onAddCard}
            className="w-full py-2.5 rounded-[10px] border border-dashed border-white/15 bg-transparent text-text-secondary text-[13px] font-medium cursor-pointer transition-all hover:bg-glass-bg hover:border-white/25 hover:text-text-primary"
          >
            + Add Card
          </button>
        </div>
      )}
    </div>
  );
}
