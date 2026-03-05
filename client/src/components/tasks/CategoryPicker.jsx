import { useState } from 'react';
import { useCategories, useCreateCategory } from '../../hooks/useCategories';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const PRESET_COLORS = ['#6366f1', '#8b5cf6', '#d946a8', '#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#3b82f6'];

export default function CategoryPicker({ selected = [], onChange }) {
  const { data } = useCategories();
  const createCategory = useCreateCategory();
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);

  const categories = data?.categories || [];

  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    createCategory.mutate({ name: newName.trim(), color: newColor }, {
      onSuccess: (data) => {
        onChange([...selected, data.category.id]);
        setNewName('');
        setNewColor(PRESET_COLORS[0]);
        setShowModal(false);
      },
    });
  };

  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-widest">
        Categories
      </label>
      <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 rounded-[10px] border border-glass-border bg-white/[0.06]">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => toggle(cat.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
              selected.includes(cat.id)
                ? 'bg-accent-purple/20 border-accent-purple/50 text-text-primary'
                : 'bg-transparent border-transparent text-text-secondary hover:bg-white/[0.06]'
            }`}
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
            {cat.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-2 py-1 rounded-lg text-xs text-text-muted hover:text-text-secondary cursor-pointer bg-transparent border-none transition-colors"
        >
          + New
        </button>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Category">
        <div className="mb-5">
          <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-widest">
            Name
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleCreate())}
            placeholder="Category name"
            className="w-full px-3.5 py-2.5 rounded-[10px] border border-glass-border bg-white/[0.06] text-text-primary text-sm outline-none transition-all placeholder:text-text-muted focus:border-accent-purple focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]"
            autoFocus
          />
        </div>
        <div className="mb-6">
          <label className="block text-xs font-semibold text-text-secondary mb-2.5 uppercase tracking-widest">
            Color
          </label>
          <div className="flex gap-2.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                className={`w-8 h-8 rounded-full cursor-pointer border-2 transition-all ${
                  newColor === c ? 'border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.2)]' : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        {createCategory.isError && (
          <div className="px-3.5 py-2.5 rounded-[10px] bg-red-500/15 border border-red-500/30 text-red-300 text-[13px] mb-4">
            {createCategory.error?.response?.data?.error || 'Failed to create category'}
          </div>
        )}
        <Button onClick={handleCreate} className="w-full" disabled={createCategory.isPending || !newName.trim()}>
          {createCategory.isPending ? 'Creating...' : 'Create Category'}
        </Button>
      </Modal>
    </div>
  );
}
