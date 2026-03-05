import { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, children }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-linear-to-br from-[#1e1e4a] to-[#151535] border border-glass-border rounded-2xl p-7 w-full max-w-[460px] mx-4 shadow-[0_25px_50px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h2 className="text-lg font-bold text-text-primary mb-5">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
