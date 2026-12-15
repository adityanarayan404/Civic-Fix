import { useState } from 'react';
import { Link } from 'react-router';
import { useClickOutside } from '../useClickOutside';

// Role-specific shortcut inside the menu
const roleLink = {
  CITIZEN: { to: '/my-issues', label: 'My Issues' },
  EMPLOYEE: { to: '/my-tasks', label: 'My Tasks' },
  ADMIN: { to: '/admin', label: 'Dashboard' }
};

function initials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

const itemClass =
  'block w-full text-left px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors';

function ProfileMenu({ user, dark, onToggleTheme, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open account menu"
        aria-expanded={open}
        className="w-9 h-9 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-medium tracking-normal flex items-center justify-center hover:ring-2 hover:ring-stone-300 dark:hover:ring-stone-600 transition"
      >
        {initials(user.name)}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-60 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg shadow-xl overflow-hidden normal-case tracking-normal">
          <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800">
            <p className="text-sm font-medium text-stone-900 dark:text-white truncate">{user.name}</p>
            <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{user.email}</p>
            <span className="inline-block mt-1.5 text-[10px] font-medium tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
              {user.role}
            </span>
          </div>

          <Link to="/profile" onClick={close} className={itemClass}>Profile</Link>
          <Link to={roleLink[user.role].to} onClick={close} className={itemClass}>{roleLink[user.role].label}</Link>
          <button onClick={onToggleTheme} className={itemClass}>
            {dark ? '☀️ Light mode' : '🌙 Dark mode'}
          </button>

          <div className="border-t border-stone-200 dark:border-stone-800">
            <button
              onClick={() => {
                close();
                onLogout();
              }}
              className={`${itemClass} text-red-600 dark:text-red-400`}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
