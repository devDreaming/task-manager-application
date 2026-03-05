import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUpdateTask, useDeleteTask } from '../../hooks/useTasks';
import Input from '../ui/Input';
import Button from '../ui/Button';
import CategoryPicker from './CategoryPicker';

const selectClass = 'form-select-arrow w-full px-3.5 py-2.5 pr-9 rounded-[10px] border border-glass-border bg-white/[0.06] text-text-primary text-sm outline-none appearance-none cursor-pointer transition-all focus:border-accent-purple focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]';
const textareaClass = 'w-full px-3.5 py-2.5 rounded-[10px] border border-glass-border bg-white/[0.06] text-text-primary text-sm outline-none transition-all placeholder:text-text-muted focus:border-accent-purple focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)] min-h-[80px]';
const labelClass = 'block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-widest';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['backlog', 'todo', 'in-progress', 'done']).optional(),
  due_date: z.string().optional(),
});

function toDateInputValue(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return '';
  return d.toISOString().split('T')[0];
}

export default function TaskEditForm({ task, onSuccess }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      status: task.status || 'todo',
      due_date: toDateInputValue(task.due_date),
    },
  });
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [categoryIds, setCategoryIds] = useState(
    (task.categories || []).map((c) => c.id)
  );

  const onSubmit = (data) => {
    const cleaned = {
      id: task.id,
      ...data,
      description: data.description || null,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
      category_ids: categoryIds,
    };
    updateTask.mutate(cleaned, {
      onSuccess: () => onSuccess?.(),
    });
  };

  const handleDelete = () => {
    deleteTask.mutate(task.id, {
      onSuccess: () => onSuccess?.(),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input label="Title" placeholder="What needs to be done?" {...register('title')} error={errors.title?.message} />
      <div className="mb-4">
        <label className={labelClass}>Description</label>
        <textarea {...register('description')} className={textareaClass} placeholder="Add more details..." rows={3} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="mb-4">
          <label className={labelClass}>Priority</label>
          <select {...register('priority')} className={selectClass}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="mb-4">
          <label className={labelClass}>Status</label>
          <select {...register('status')} className={selectClass}>
            <option value="backlog">Backlog</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>
      <CategoryPicker selected={categoryIds} onChange={setCategoryIds} />
      <Input label="Due Date" type="date" {...register('due_date')} />
      {(updateTask.isError || deleteTask.isError) && (
        <div className="px-3.5 py-2.5 rounded-[10px] bg-red-500/15 border border-red-500/30 text-red-300 text-[13px] mb-4">
          {updateTask.error?.response?.data?.error || deleteTask.error?.response?.data?.error || 'Something went wrong'}
        </div>
      )}
      <div className="flex gap-2.5 mt-1">
        <Button type="submit" className="flex-1" disabled={updateTask.isPending}>
          {updateTask.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button type="button" variant="danger" onClick={handleDelete} disabled={deleteTask.isPending}>
          {deleteTask.isPending ? '...' : 'Delete'}
        </Button>
      </div>
    </form>
  );
}
