import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { apiFetch } from '../api';
import { typeLabel } from '../issueTypes';
import { useClickOutside } from '../useClickOutside';

// Turns one history row into a sentence for the logged-in user
function message(entry, role) {
  const what = typeLabel(entry);
  if (role === 'EMPLOYEE') return `New task: ${what}`;
  const text = {
    VERIFIED: `Your ${what} report was verified`,
    ASSIGNED: `A worker was assigned to your ${what} report`,
    IN_PROGRESS: `Work started on your ${what} report`,
    RESOLVED: `Your ${what} report was resolved 🎉`
  };
  return text[entry.status] || `Update on your ${what} report`;
}

function timeAgo(dateString) {
  const minutes = Math.floor((Date.now() - new Date(dateString)) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

function NotificationBell({ user }) {
  const location = useLocation();
  const [items, setItems] = useState(null); // null = not loaded / unavailable, so no bell
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  // "Seen" is remembered per user in localStorage as the time of the newest update we showed
  const seenKey = `notificationsSeen:${user.id}`;
  const [lastSeen, setLastSeen] = useState(localStorage.getItem(seenKey) || '');

  // Reload on every page change, so new updates show up as the user moves around
  useEffect(() => {
    apiFetch('/api/notifications')
      .then(setItems)
      .catch(() => setItems(null));
  }, [location.pathname]);

  if (!items) return null;

  const unread = items.filter((item) => !lastSeen || item.created_at > lastSeen).length;

  function toggle() {
    const opening = !open;
    setOpen(opening);
    if (opening && items.length > 0) {
      // Use the server's newest timestamp, not the PC clock, so a wrong clock can't break it
      localStorage.setItem(seenKey, items[0].created_at);
      setLastSeen(items[0].created_at);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggle}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        className="relative text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-medium leading-4 text-center tracking-normal">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg shadow-xl overflow-hidden normal-case tracking-normal">
          <p className="px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-stone-400 border-b border-stone-200 dark:border-stone-800">
            Notifications
          </p>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-stone-500 dark:text-stone-400 text-center">
              Nothing yet. Updates on your {user.role === 'EMPLOYEE' ? 'tasks' : 'reports'} will show up here.
            </p>
          ) : (
            <ul className="max-h-96 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/issues/${item.issue_id}`}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                  >
                    <p className="text-sm text-stone-900 dark:text-stone-100">{message(item, user.role)}</p>
                    {item.comment && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">"{item.comment}"</p>
                    )}
                    <p className="text-[11px] text-stone-400 mt-1">
                      Issue #{item.issue_id} · by {item.updated_by} · {timeAgo(item.created_at)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
