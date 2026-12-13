import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// The links each role sees. Defined once, then rendered twice:
// as a row on desktop and as a dropdown list on phones.
function getLinks(user) {
  const links = [
    { to: '/issues', label: 'All Issues' },
    { to: '/map', label: 'Map' }
  ];
  if (user?.role === 'CITIZEN') links.push({ to: '/my-issues', label: 'My Issues' });
  if (user?.role === 'EMPLOYEE') links.push({ to: '/my-tasks', label: 'My Tasks' });
  if (user?.role === 'ADMIN') {
    links.push({ to: '/admin', label: 'Dashboard' });
    links.push({ to: '/admin/users', label: 'Users' });
  }
  return links;
}

const primaryButton =
  'bg-stone-900 dark:bg-white text-white dark:text-stone-900 px-5 py-2 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors uppercase tracking-[0.2em] text-center';
const outlineButton =
  'border border-stone-300 dark:border-stone-600 px-5 py-2 text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white transition-colors uppercase tracking-[0.2em] text-center';

// NavLink gives us isActive, so the current page's link is highlighted
function linkClass({ isActive }) {
  return `transition-colors ${
    isActive
      ? 'text-stone-900 dark:text-white'
      : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
  }`;
}

function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  const [menuOpen, setMenuOpen] = useState(false);

  const links = getLinks(user);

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
    <button
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
    >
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

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 dark:bg-stone-950/80 backdrop-blur border-b border-stone-200 dark:border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" onClick={closeMenu} className="text-sm font-medium tracking-[0.3em] uppercase text-stone-900 dark:text-white">
          CivicFix
        </Link>

        {/* desktop: everything in one row (hidden below the md breakpoint, 768px) */}
        <div className="hidden md:flex items-center gap-7 text-xs uppercase tracking-[0.2em]">
          {links.map((link) => (
            // `end` stops /admin from staying highlighted on /admin/users
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}

          {user ? (
            <>
              {user.role === 'CITIZEN' && (
                <Link to="/report" className={primaryButton}>Report Issue</Link>
              )}
              <NavLink
                to="/profile"
                className="text-stone-400 hover:text-stone-900 dark:hover:text-white normal-case tracking-normal transition-colors"
              >
                {user.name}
              </NavLink>
              <button onClick={handleLogout} className={outlineButton}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <Link to="/register" className={primaryButton}>Register</Link>
            </>
          )}

          {themeButton}
        </div>

        {/* phone: theme toggle + hamburger button */}
        <div className="flex md:hidden items-center gap-5">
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
        <div className="md:hidden border-t border-stone-200 dark:border-white/10 px-6 py-5 flex flex-col gap-4 text-xs uppercase tracking-[0.2em] bg-white dark:bg-stone-950">
          {user && (
            <NavLink to="/profile" onClick={closeMenu} className="normal-case tracking-normal text-sm text-stone-900 dark:text-white">
              {user.name} <span className="text-stone-400">· {user.role.toLowerCase()}</span>
            </NavLink>
          )}

          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end onClick={closeMenu} className={linkClass}>
              {link.label}
            </NavLink>
          ))}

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
