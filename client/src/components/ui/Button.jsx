const VARIANTS = {
  primary: 'bg-gradient-to-br from-accent-purple to-accent-pink text-white hover:shadow-[0_4px_20px_rgba(139,92,246,0.4)] hover:-translate-y-px',
  secondary: 'bg-glass-bg border border-glass-border text-text-primary hover:bg-glass-bg-hover',
  danger: 'bg-red-500/20 text-red-300 hover:bg-red-500/30',
};

export default function Button({ children, variant = 'primary', className = '', disabled, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] border-none text-sm font-semibold cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
