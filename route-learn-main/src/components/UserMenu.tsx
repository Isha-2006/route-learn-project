import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LogOut, Shield, User as UserIcon } from 'lucide-react';

const UserMenu = () => {
  const { user, role, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;
  const initial = (user.email?.[0] ?? '?').toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-xl bg-campus-field text-primary-foreground flex items-center justify-center text-sm font-semibold hover:opacity-90 transition-opacity"
        aria-label="Account menu"
      >
        {initial}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-card border border-border rounded-xl shadow-xl py-1 z-50">
          <div className="px-3 py-2 border-b border-border">
            <div className="text-sm font-medium text-foreground truncate">{user.email}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              {role === 'admin' ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
              {role === 'admin' ? 'Administrator' : 'User'}
            </div>
          </div>
          <button
            onClick={() => { setOpen(false); signOut(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
