import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';

const roleStyles = {
  ADMIN: 'bg-stone-900 text-white dark:bg-white dark:text-stone-900',
  EMPLOYEE: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  CITIZEN: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
};

const roleOptions = ['ALL', 'CITIZEN', 'EMPLOYEE', 'ADMIN'];

function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;

    async function loadUsers() {
      try {
        setUsers(await apiFetch('/api/users'));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  const visibleUsers = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter);

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-4xl mx-auto fade-up">
        <Link to="/admin" className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors">
          ← Dashboard
        </Link>
        <h1 className="font-serif text-4xl font-medium mt-4 mb-8">Users</h1>

        {/* role filter as pill buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          {roleOptions.map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.15em] border transition-colors ${
                roleFilter === r
                  ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-900 border-stone-900 dark:border-white'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700 hover:border-stone-900 dark:hover:border-white'
              }`}
            >
              {r === 'ALL' ? 'All' : r}
              {!loading && (
                <span className="ml-1.5 opacity-60">
                  {r === 'ALL' ? users.length : users.filter((u) => u.role === r).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {error && (
          <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-md max-w-md mb-6">
            {error}
          </p>
        )}

        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 text-left text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                <th className="px-5 py-3 font-medium">#</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="px-5 py-4">
                    <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded animate-pulse" />
                  </td>
                </tr>
              )}
              {!loading &&
                visibleUsers.map((u) => (
                  <tr key={u.id} className="border-b border-stone-100 dark:border-stone-800/60 last:border-0">
                    <td className="px-5 py-3.5 text-stone-400">{u.id}</td>
                    <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                      {u.name}
                      {u.id === user.id && <span className="ml-2 text-xs font-normal text-stone-400">(you)</span>}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600 dark:text-stone-300">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block text-[10px] font-medium tracking-wider px-2.5 py-1 rounded-full ${roleStyles[u.role] || roleStyles.CITIZEN}`}>
                        {u.role}
                      </span>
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

export default Users;
