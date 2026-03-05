import { forwardRef } from 'react';

const Input = forwardRef(function Input({ label, error, className = '', ...props }, ref) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-widest">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={`w-full px-3.5 py-2.5 rounded-[10px] border bg-white/[0.06] text-text-primary text-sm outline-none transition-all placeholder:text-text-muted focus:border-accent-purple focus:bg-white/10 focus:shadow-[0_0_0_3px_rgba(139,92,246,0.15)] ${error ? 'border-priority-high' : 'border-glass-border'} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-300 mt-1">{error}</p>}
    </div>
  );
});

export default Input;
