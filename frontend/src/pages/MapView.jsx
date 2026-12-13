import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import IssueMap from '../components/IssueMap';
import { STATUS_COLORS } from '../mapConfig';

const statuses = Object.keys(STATUS_COLORS);

function MapView() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Which statuses are shown on the map. All are on by default.
  const [shown, setShown] = useState(statuses);

  useEffect(() => {
    async function loadIssues() {
      try {
        setIssues(await apiFetch('/api/issues'));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadIssues();
  }, []);

  function toggleStatus(status) {
    setShown(shown.includes(status) ? shown.filter((s) => s !== status) : [...shown, status]);
  }

  const visibleIssues = issues.filter((issue) => shown.includes(issue.status));

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-6xl mx-auto fade-up">
        <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400 mb-4">
          Across the city
        </p>
        <h1 className="font-serif text-4xl font-medium mb-6">Issue Map</h1>

        {/* legend doubles as a filter: click a status to hide/show its pins */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {statuses.map((status) => {
            const active = shown.includes(status);
            const count = issues.filter((issue) => issue.status === status).length;
            return (
              <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                  active
                    ? 'bg-white dark:bg-stone-900 border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    : 'border-transparent text-stone-400 dark:text-stone-500 line-through'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                {status.replace('_', ' ')}
                <span className="opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-md max-w-md mb-6">
            {error}
          </p>
        )}

        {loading ? (
          <div className="h-[70vh] rounded-xl bg-stone-200 dark:bg-stone-800 animate-pulse" />
        ) : (
          <IssueMap issues={visibleIssues} />
        )}

        <p className="text-xs text-stone-500 dark:text-stone-400 mt-3">
          Showing {visibleIssues.length} of {issues.length} issues · click a pin for details
        </p>
      </div>
    </div>
  );
}

export default MapView;
