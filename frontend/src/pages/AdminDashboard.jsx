import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { matchesSearch } from '../search';
import { typeLabel } from '../issueTypes';
import TypeFilter from '../components/TypeFilter';

const statuses = ['REPORTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
const priorityOptions = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

// What the admin should do next for each status (null = nothing for the admin)
const nextStep = {
  REPORTED: 'Verify',
  VERIFIED: 'Assign',
  ASSIGNED: null,
  IN_PROGRESS: null,
  RESOLVED: null
};

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;

    async function loadData() {
      try {
        const [issueData, userData] = await Promise.all([
          apiFetch('/api/issues'),
          apiFetch('/api/users')
        ]);
        setIssues(issueData);
        setUsers(userData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  // Count issues per status for the summary cards
  const counts = {};
  statuses.forEach((s) => {
    counts[s] = issues.filter((issue) => issue.status === s).length;
  });

  const visibleIssues = issues
    .filter((issue) => statusFilter === 'ALL' || issue.status === statusFilter)
    .filter((issue) => typeFilter === 'ALL' || issue.type === typeFilter)
    .filter((issue) => priorityFilter === 'ALL' || issue.priority === priorityFilter)
    .filter((issue) => matchesSearch(issue, search.trim()));

  function assigneeName(id) {
    if (!id) return '—';
    const found = users.find((u) => u.id === id);
    return found ? found.name : `User #${id}`;
  }

  const selectClass =
    'border border-stone-300 dark:border-stone-700 rounded-md px-3 py-2 text-sm text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400';

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-6xl mx-auto fade-up">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400 mb-4">
              Administration
            </p>
            <h1 className="font-serif text-4xl font-medium">Dashboard</h1>
          </div>
          <Link
            to="/admin/users"
            className="text-sm text-stone-900 dark:text-white underline underline-offset-4 hover:text-stone-600 dark:hover:text-stone-300"
          >
            Manage users →
          </Link>
        </div>

        {/* status count cards: click one to filter the table */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`text-left rounded-xl border p-4 transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-stone-900 dark:bg-white border-stone-900 dark:border-white text-white dark:text-stone-900'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
            }`}
          >
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-70 mb-2">Total</p>
            <p className="font-serif text-3xl">{loading ? '–' : issues.length}</p>
          </button>
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? 'ALL' : s)}
              className={`text-left rounded-xl border p-4 transition-colors ${
                statusFilter === s
                  ? 'bg-stone-900 dark:bg-white border-stone-900 dark:border-white text-white dark:text-stone-900'
                  : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
              }`}
            >
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-70 mb-2">{s.replace('_', ' ')}</p>
              <p className="font-serif text-3xl">{loading ? '–' : counts[s]}</p>
            </button>
          ))}
        </div>

        {/* filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search #id, description, address..."
            className={`${selectClass} w-full sm:w-72 placeholder-stone-400 dark:placeholder-stone-500`}
          />
          <TypeFilter value={typeFilter} onChange={setTypeFilter} className={selectClass} />
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className={selectClass}>
            {priorityOptions.map((p) => (
              <option key={p} value={p}>{p === 'ALL' ? 'All priorities' : p}</option>
            ))}
          </select>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Showing {visibleIssues.length} of {issues.length}
          </span>
        </div>

        {error && (
          <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-md max-w-md mb-6">
            {error}
          </p>
        )}

        {/* issue table: overflow-x-auto lets it scroll sideways on phones */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 text-left text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                <th className="px-5 py-3 font-medium">#</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Reported by</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Assignee</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Next step</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                [1, 2, 3].map((n) => (
                  <tr key={n} className="border-b border-stone-100 dark:border-stone-800/60">
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded animate-pulse" />
                    </td>
                  </tr>
                ))}

              {!loading && visibleIssues.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-stone-500 dark:text-stone-400">
                    No issues match your filters.
                  </td>
                </tr>
              )}

              {!loading &&
                visibleIssues.map((issue) => (
                  <tr
                    key={issue.id}
                    onClick={() => navigate(`/issues/${issue.id}`)}
                    className="border-b border-stone-100 dark:border-stone-800/60 last:border-0 hover:bg-stone-50 dark:hover:bg-stone-800/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-4 text-stone-400">{issue.id}</td>
                    <td className="px-5 py-4 font-medium max-w-[220px] truncate" title={typeLabel(issue)}>{typeLabel(issue)}</td>
                    <td className="px-5 py-4 text-stone-600 dark:text-stone-300 whitespace-nowrap">{issue.reported_by}</td>
                    <td className="px-5 py-4"><PriorityBadge priority={issue.priority} /></td>
                    <td className="px-5 py-4"><StatusBadge status={issue.status} /></td>
                    <td className="px-5 py-4 text-stone-600 dark:text-stone-300 whitespace-nowrap">{assigneeName(issue.assigned_to)}</td>
                    <td className="px-5 py-4 text-stone-400 whitespace-nowrap">{formatDate(issue.created_at)}</td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {nextStep[issue.status] ? (
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                          {nextStep[issue.status]} →
                        </span>
                      ) : (
                        <span className="text-xs text-stone-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
