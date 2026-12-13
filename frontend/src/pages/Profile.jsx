import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import IssueCard from '../components/IssueCard';

// Each role gets stats from the endpoint that matches what they do
const roleInfo = {
  CITIZEN: { endpoint: '/api/issues/mine', statsTitle: 'Your reports', link: '/my-issues', linkLabel: 'All my issues' },
  EMPLOYEE: { endpoint: '/api/issues/assigned', statsTitle: 'Your tasks', link: '/my-tasks', linkLabel: 'All my tasks' },
  ADMIN: { endpoint: '/api/issues', statsTitle: 'City-wide issues', link: '/admin', linkLabel: 'Open dashboard' }
};

function Profile() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    async function loadIssues() {
      try {
        setIssues(await apiFetch(roleInfo[user.role].endpoint));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const info = roleInfo[user.role];
  const resolved = issues.filter((issue) => issue.status === 'RESOLVED').length;
  const open = issues.length - resolved;

  // "AN" from "Aditya Narayan": first letter of up to two words
  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const stats = [
    { label: 'Total', value: issues.length },
    { label: 'Open', value: open },
    { label: 'Resolved', value: resolved }
  ];

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-4xl mx-auto fade-up">
        {/* account card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 sm:p-8 flex items-center gap-5 mb-6">
          <div className="w-16 h-16 shrink-0 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 flex items-center justify-center font-serif text-2xl">
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-3xl font-medium truncate">{user.name}</h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 truncate">{user.email}</p>
            <span className="inline-block mt-2 text-[10px] font-medium tracking-wider px-2.5 py-1 rounded-full bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
              {user.role}
            </span>
          </div>
        </div>

        {/* stats */}
        <h2 className="text-[11px] uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400 mb-3">
          {info.statsTitle}
        </h2>
        <div className="grid grid-cols-3 gap-3 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 sm:p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400 mb-2">{stat.label}</p>
              <p className="font-serif text-3xl sm:text-4xl">{loading ? '–' : stat.value}</p>
            </div>
          ))}
        </div>

        {error && (
          <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-md max-w-md mb-6">
            {error}
          </p>
        )}

        {/* most recent three */}
        {!loading && issues.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400">Most recent</h2>
              <Link to={info.link} className="text-sm text-stone-900 dark:text-white underline underline-offset-4">
                {info.linkLabel} →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {issues.slice(0, 3).map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          </>
        )}

        {!loading && !error && issues.length === 0 && (
          <p className="text-stone-500 dark:text-stone-400">
            {user.role === 'CITIZEN' ? (
              <>Nothing reported yet. <Link to="/report" className="underline underline-offset-4 text-stone-900 dark:text-white">Report your first issue</Link></>
            ) : (
              'Nothing here yet.'
            )}
          </p>
        )}
      </div>
    </div>
  );
}

export default Profile;
