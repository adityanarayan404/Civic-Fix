import { useEffect, useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import IssueCard from '../components/IssueCard';
import SkeletonCard from '../components/SkeletonCard';

// Lower number = more urgent, so sorting by this puts CRITICAL first
const priorityRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

function TaskGrid({ issues }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} />
      ))}
    </div>
  );
}

function MyTasks() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'EMPLOYEE') return;

    async function loadTasks() {
      try {
        const data = await apiFetch('/api/issues/assigned');
        setIssues(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, [user]);

  if (!user || user.role !== 'EMPLOYEE') {
    return <Navigate to="/" replace />;
  }

  // Open tasks first, most urgent at the top. The API already returns newest first,
  // and sort() keeps that order for tasks with the same priority.
  const openTasks = issues
    .filter((issue) => issue.status !== 'RESOLVED')
    .sort((a, b) => (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9));
  const completedTasks = issues.filter((issue) => issue.status === 'RESOLVED');

  const sectionTitle = 'flex items-baseline gap-3 text-[11px] uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400 mb-4';

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400 mb-4">
          Assigned to you
        </p>
        <h1 className="font-serif text-4xl font-medium mb-10">My Tasks</h1>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        )}

        {error && (
          <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-md max-w-md">
            {error}
          </p>
        )}

        {!loading && !error && issues.length === 0 && (
          <p className="text-stone-500 dark:text-stone-400">No issues are assigned to you right now.</p>
        )}

        {!loading && !error && issues.length > 0 && (
          <>
            <h2 className={sectionTitle}>
              Open <span className="text-stone-900 dark:text-white font-medium tracking-normal">{openTasks.length}</span>
            </h2>
            {openTasks.length > 0 ? (
              <TaskGrid issues={openTasks} />
            ) : (
              <p className="text-stone-500 dark:text-stone-400">All caught up. No open tasks right now. 🎉</p>
            )}

            {completedTasks.length > 0 && (
              <div className="mt-14">
                <h2 className={sectionTitle}>
                  Completed <span className="text-stone-900 dark:text-white font-medium tracking-normal">{completedTasks.length}</span>
                </h2>
                {/* slightly faded so the eye goes to open work first */}
                <div className="opacity-75 hover:opacity-100 transition-opacity">
                  <TaskGrid issues={completedTasks} />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyTasks;
