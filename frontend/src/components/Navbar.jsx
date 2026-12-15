import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../api';
import { isDemoUser } from '../demoAccounts';
import { GITHUB_URL } from '../links';
import ProfileMenu from './ProfileMenu';
import DemoSwitcher from './DemoSwitcher';
import NotificationBell from './NotificationBell';

// The links each role sees. Defined once, then rendered twice:
// as a row on desktop and as a dropdown list on phones.
// `badge` is the number shown next to a link (things waiting for this person).
function getLinks(user, actionCount) {
  const links = [
    { to: '/issues', label: 'All Issues' },
    { to: '/map', label: 'Map' }
  ];
  if (user?.role === 'CITIZEN') links.push({ to: '/my-issues', label: 'My Issues' });
  if (user?.role === 'EMPLOYEE') links.push({ to: '/my-tasks', label: 'My Tasks', badge: actionCount });
  if (user?.role === 'ADMIN') {
    links.push({ to: '/admin', label: 'Dashboard', badge: actionCount });
    links.push({ to: '/admin/users', label: 'Users' });
  }
  links.push({ to: '/about', label: 'About' });
  return links;
}

const primaryButton =
  'bg-stone-900 dark:bg-white text-white dark:text-stone-900 px-5 py-2 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors uppercase tracking-[0.2em] text-center';
const outlineButton =
  'border border-stone-300 dark:border-stone-600 px-5 py-2 text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white transition-colors uppercase tracking-[0.2em] text-center';
const iconButton =
  'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors';

// NavLink gives us isActive, so the current page's link is highlighted
function linkClass({ isActive }) {
  return `inline-flex items-center gap-1.5 transition-colors ${
    isActive
      ? 'text-stone-900 dark:text-white'
      : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
  }`;
}

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-white text-[10px] font-medium leading-5 text-center tracking-normal">
      {count}
    </span>
  );
}

function GithubIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z" />
    </svg>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionCount, setActionCount] = useState(0);

  // Badge numbers: what is waiting for this person to act on.
  // Reloaded on every page change, so they stay fresh after verifying, assigning, resolving...
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      apiFetch('/api/issues')
        .then((issues) => setActionCount(issues.filter((i) => i.status === 'REPORTED' || i.status === 'VERIFIED').length))
        .catch(() => setActionCount(0));
    } else if (user?.role === 'EMPLOYEE') {
      apiFetch('/api/issues/assigned')
        .then((issues) => setActionCount(issues.filter((i) => i.status !== 'RESOLVED').length))
        .catch(() => setActionCount(0));
    }
  }, [user, location.pathname]);

  const links = getLinks(user, user && user.role !== 'CITIZEN' ? actionCount : 0);
  const demo = isDemoUser(user);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }

  function handleLogout() {
    setMenuOpen(false);
    logout();
    showToast('Logged out');
    navigate('/');
  }

  const closeMenu = () => setMenuOpen(false);

  const themeButton = (
    <button onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className={iconButton}>
      {dark ? (
        // sun icon
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        // moon icon
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );

  const githubLink = (
    <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Source code on GitHub" className={iconButton}>
      <GithubIcon />
    </a>
  );

  // Admins have badges instead; the bell is for updates on your reports (citizen) or new tasks (employee)
  const showBell = user && (user.role === 'CITIZEN' || user.role === 'EMPLOYEE');

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 dark:bg-stone-950/80 backdrop-blur border-b border-stone-200 dark:border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <Link to="/" onClick={closeMenu} className="text-sm font-medium tracking-[0.3em] uppercase text-stone-900 dark:text-white">
          CivicFix
        </Link>

        {/* desktop: everything in one row (hidden below the lg breakpoint, 1024px) */}
        <div className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-[0.2em]">
          {links.map((link) => (
            // `end` stops /admin from staying highlighted on /admin/users
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
              <Badge count={link.badge} />
            </NavLink>
          ))}

          {user ? (
            <>
              {user.role === 'CITIZEN' && (
                <Link to="/report" className={primaryButton}>Report Issue</Link>
              )}
              {demo && <DemoSwitcher />}
              {showBell && <NotificationBell user={user} />}
              {githubLink}
              <ProfileMenu user={user} dark={dark} onToggleTheme={toggleTheme} onLogout={handleLogout} />
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <Link to="/register" className={primaryButton}>Register</Link>
              {githubLink}
              {themeButton}
            </>
          )}
        </div>

        {/* phone/tablet: bell + theme toggle + hamburger */}
        <div className="flex lg:hidden items-center gap-5">
          {showBell && <NotificationBell user={user} />}
          {themeButton}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="text-stone-700 dark:text-stone-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* phone dropdown: only rendered while open */}
      {menuOpen && (
        <div className="lg:hidden border-t border-stone-200 dark:border-white/10 px-6 py-5 flex flex-col gap-4 text-xs uppercase tracking-[0.2em] bg-white dark:bg-stone-950">
          {user && (
            <div className="flex items-center justify-between gap-3">
              <NavLink to="/profile" onClick={closeMenu} className="normal-case tracking-normal text-sm text-stone-900 dark:text-white">
                {user.name} <span className="text-stone-400">· {user.role.toLowerCase()}</span>
              </NavLink>
              {demo && <DemoSwitcher onSwitched={closeMenu} />}
            </div>
          )}

          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end onClick={closeMenu} className={linkClass}>
              {link.label}
              <Badge count={link.badge} />
            </NavLink>
          ))}

          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={`${linkClass({ isActive: false })}`}>
            <GithubIcon /> GitHub
          </a>

          {user ? (
            <>
              {user.role === 'CITIZEN' && (
                <Link to="/report" onClick={closeMenu} className={`${primaryButton} py-3`}>Report Issue</Link>
              )}
              <button onClick={handleLogout} className={`${outlineButton} py-3`}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu} className={`${outlineButton} py-3`}>Login</Link>
              <Link to="/register" onClick={closeMenu} className={`${primaryButton} py-3`}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
