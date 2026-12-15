import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../api';
import { DEMO_ACCOUNTS } from '../demoAccounts';
import { HOME_FOR } from '../roles';
import { useClickOutside } from '../useClickOutside';

const roleLabels = { CITIZEN: 'Citizen', EMPLOYEE: 'Employee', ADMIN: 'Admin' };

// "Demo: Citizen ▾" pill. Lets a recruiter jump between roles without logging out.
function DemoSwitcher({ onSwitched }) {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  async function switchTo(role) {
    setOpen(false);
    setSwitching(true);
    try {
      // a real login with that role's demo account, so the backend still checks everything
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(DEMO_ACCOUNTS[role])
      });
      login(data.token, data.user);
      showToast(`Switched to the ${roleLabels[role].toLowerCase()} demo`);
      navigate(HOME_FOR[role]);
      if (onSwitched) onSwitched();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={switching}
        aria-expanded={open}
        className="flex items-center gap-2 border border-stone-300 dark:border-stone-600 px-4 py-2 text-xs uppercase tracking-[0.15em] text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white transition-colors disabled:opacity-50"
      >
        Change demo role:
        <span className="font-semibold text-stone-900 dark:text-white">
          {switching ? 'Switching...' : roleLabels[user.role]}
        </span>
        {/* small chevron that flips when the menu is open */}
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden normal-case tracking-normal">
          <p className="px-4 pt-3 pb-2 text-[10px] uppercase tracking-[0.2em] text-stone-400">Switch demo role</p>
          {Object.keys(roleLabels).map((role) => (
            <button
              key={role}
              onClick={() => switchTo(role)}
              disabled={role === user.role}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:text-stone-900 dark:disabled:text-white disabled:font-medium disabled:hover:bg-transparent transition-colors"
            >
              {roleLabels[role]}
              {role === user.role && <span className="text-xs text-stone-400">current</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default DemoSwitcher;
