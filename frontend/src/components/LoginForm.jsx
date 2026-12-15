import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import { useToast } from '../context/ToastContext';
import PasswordInput from './PasswordInput';
import { DEMO_ACCOUNTS } from '../demoAccounts';
import { HOME_FOR } from '../roles';

const roles = [
  { value: 'CITIZEN', label: 'Citizen', demoHint: 'report an issue and track it' },
  { value: 'EMPLOYEE', label: 'Employee', demoHint: 'work on assigned tasks' },
  { value: 'ADMIN', label: 'Admin', demoHint: 'verify, prioritise and assign' }
];

function LoginForm({ autoFocus = false }) {
  const [role, setRole] = useState('CITIZEN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Shared by the normal form and the demo button: same API call, same role check
  async function logInAs(loginEmail, loginPassword, welcomeMessage) {
    setError('');
    setLoading(true);

    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      if (data.user.role !== role) {
        setError(
          `This account is registered as ${data.user.role.toLowerCase()}. Switch to the ${data.user.role.toLowerCase()} tab to login.`
        );
        return;
      }

      login(data.token, data.user);
      showToast(welcomeMessage || `Welcome back, ${data.user.name}`);
      navigate(HOME_FOR[data.user.role] || '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    logInAs(email, password);
  }

  function handleDemoLogin() {
    const demo = DEMO_ACCOUNTS[role];
    logInAs(demo.email, demo.password, `Demo mode: you're logged in as a ${role.toLowerCase()}`);
  }

  const currentRole = roles.find((r) => r.value === role);

  return (
    <div>
      {/* role tabs */}
      <div className="flex bg-stone-100 dark:bg-stone-800 rounded-md p-1 mb-6">
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setRole(r.value)}
            className={`flex-1 py-2 text-sm rounded transition-colors ${
              role === r.value
                ? 'bg-white dark:bg-stone-950 shadow-sm font-medium text-stone-900 dark:text-white'
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 mb-5 rounded-md">
          {error}
        </p>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus={autoFocus}
            placeholder="you@example.com"
            className="w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">Password</label>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-medium rounded-md py-3 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors disabled:opacity-50"
        >
          {loading ? 'Logging in...' : `Login as ${currentRole.label}`}
        </button>
      </form>

      {/* one-click demo for recruiters: uses the role tab that is selected above */}
      <div className="flex items-center gap-3 my-5 text-[10px] uppercase tracking-[0.25em] text-stone-400">
        <span className="flex-1 h-px bg-stone-200 dark:bg-stone-700" />
        or
        <span className="flex-1 h-px bg-stone-200 dark:bg-stone-700" />
      </div>
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading}
        className="w-full border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200 rounded-md py-3 px-4 text-sm hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors disabled:opacity-50"
      >
        <span className="font-medium">⚡ Try the {currentRole.label.toLowerCase()} demo</span>
        <span className="block text-xs opacity-75 mt-0.5">No sign-up needed: {currentRole.demoHint}</span>
      </button>

      {role === 'CITIZEN' && (
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-6 text-center">
          Don't have an account?{' '}
          <Link to="/register" className="text-stone-900 dark:text-white font-medium underline underline-offset-4 hover:text-stone-600 dark:hover:text-stone-300">
            Sign up
          </Link>
        </p>
      )}
    </div>
  );
}

export default LoginForm;
