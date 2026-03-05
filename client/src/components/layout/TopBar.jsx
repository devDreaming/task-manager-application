import { useState, useRef, useEffect } from 'react';
import useAuthStore from '../../store/authStore';
import { useLogout } from '../../hooks/useAuth';


export default function TopBar({ onAddTask }) {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const [showMenu, setShowMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase()
    : '?';

  useEffect(() => {
    if (!showMenu) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showMenu]);

  useEffect(() => {
    if (!showSearch) return;
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setShowSearch(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showSearch]);

  return (
    <header className="h-[60px] flex items-center px-4 md:px-6 gap-3 md:gap-4 shrink-0 relative">
      <img src="/logo.svg" alt="Logo" width="20" height="20" />
      <div className="text-base font-extrabold tracking-tight">
        Task<span className="text-accent-purple">Manager</span>
      </div>

      <div className="flex-1" />

      {/* Desktop search */}
      <div className="hidden md:block flex-[0_1_400px] relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Search"
          className="w-full h-[38px] pl-10 pr-4 rounded-lg border border-glass-border bg-white/[0.08] text-text-primary text-[13px] outline-none transition-all placeholder:text-text-muted focus:bg-white/[0.12] focus:border-white/20"
        />
      </div>

      {/* Mobile search icon */}
      <button
        onClick={() => setShowSearch(true)}
        className="md:hidden w-9 h-9 rounded-lg border-none bg-transparent text-text-secondary cursor-pointer flex items-center justify-center transition-colors hover:bg-glass-bg-hover hover:text-text-primary"
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      </button>

      {/* Mobile search overlay */}
      {showSearch && (
        <div ref={searchRef} className="md:hidden absolute inset-x-0 top-0 h-[60px] z-50 flex items-center px-4 gap-3 bg-[#151535]">
          <svg className="shrink-0 text-text-muted" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search tasks..."
            autoFocus
            className="flex-1 h-[38px] px-3 rounded-lg border border-glass-border bg-white/[0.08] text-text-primary text-[13px] outline-none placeholder:text-text-muted focus:bg-white/[0.12] focus:border-white/20"
          />
          <button
            onClick={() => setShowSearch(false)}
            className="shrink-0 text-text-muted text-[13px] font-medium bg-transparent border-none cursor-pointer hover:text-text-primary"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 md:gap-3">
        {onAddTask && (
          <button
            onClick={onAddTask}
            className="inline-flex items-center justify-center gap-2 w-9 h-9 md:w-auto md:h-auto md:px-[18px] md:py-2 rounded-lg border-none bg-accent-pink text-white text-[13px] font-semibold cursor-pointer transition-all hover:brightness-110"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden md:inline">Add Task</span>
          </button>
        )}

        <div ref={menuRef} className="relative">
          <div
            className="flex items-center gap-2.5 py-1 px-1 md:px-2 rounded-[10px] cursor-pointer transition-colors hover:bg-glass-bg-hover"
            onClick={() => setShowMenu(!showMenu)}
          >
            <span className="hidden md:inline text-[13px] font-medium text-text-primary">
              Hi {user?.name?.split(' ')[0] || 'User'}
            </span>
            <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-sm font-bold text-white border-2 border-white/20">
              {initials}
            </div>
          </div>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-44 bg-glass-card border border-glass-border rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.4)] overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-glass-border">
                <div className="text-sm font-semibold text-text-primary truncate">{user?.name}</div>
                <div className="text-xs text-text-muted truncate">{user?.email}</div>
              </div>
              <button
                onClick={() => {
                  setShowMenu(false);
                  logout.mutate();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] text-red-400 bg-transparent border-none cursor-pointer transition-colors hover:bg-white/[0.06]"
              >
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
