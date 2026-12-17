import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useToast } from '../context/ToastContext';

const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// Numbered step title: a tick when done, a lock while it can't be used yet
function StepHeading({ number, title, done, locked }) {
  let circleClass = 'border border-stone-300 dark:border-stone-600 text-stone-600 dark:text-stone-300';
  if (done) circleClass = 'bg-emerald-600 text-white';
  if (locked) circleClass = 'border border-stone-200 dark:border-stone-700 text-stone-400 dark:text-stone-500';

  return (
    <div className="flex items-center gap-3 mb-3">
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${circleClass}`}>
        {done ? '✓' : number}
      </span>
      <span className={`text-sm font-medium ${locked ? 'text-stone-400 dark:text-stone-500' : 'text-stone-900 dark:text-stone-100'}`}>
        {title}
      </span>
      {done && <span className="text-[11px] uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">Done</span>}
      {locked && (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-stone-400 dark:text-stone-500" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Locked">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      )}
    </div>
  );
}

function AdminPanel({ issue, onUpdated }) {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Only employees can be assigned, so filter the full user list down to them
  useEffect(() => {
    async function loadEmployees() {
      try {
        const users = await apiFetch('/api/users');
        setEmployees(users.filter((u) => u.role === 'EMPLOYEE'));
      } catch (err) {
        setError(err.message);
      }
    }
    loadEmployees();
  }, []);

  // Mirrors the backend rules: verify only from REPORTED, assign only after verify and before resolve
  const canVerify = issue.status === 'REPORTED';
  const canAssign = issue.status !== 'REPORTED' && issue.status !== 'RESOLVED';
  const currentAssignee = employees.find((e) => e.id === issue.assigned_to);

  // One helper for all three actions: run the request, show errors, reload the page data
  async function runAction(request, successMessage) {
    setError('');
    setLoading(true);
    try {
      await request();
      setComment('');
      setEmployeeId('');
      showToast(successMessage);
      onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleVerify() {
    runAction(() =>
      apiFetch(`/api/issues/${issue.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'VERIFIED', comment })
      }),
      'Issue verified'
    );
  }

  function handleAssign(e) {
    e.preventDefault();
    const employee = employees.find((emp) => emp.id === Number(employeeId));
    runAction(
      () =>
        apiFetch(`/api/issues/${issue.id}/assign`, {
          method: 'POST',
          body: JSON.stringify({ employee_id: Number(employeeId) })
        }),
      `Assigned to ${employee ? employee.name : 'employee'}`
    );
  }

  function handlePriority(e) {
    const priority = e.target.value;
    runAction(() =>
      apiFetch(`/api/issues/${issue.id}/priority`, {
        method: 'PATCH',
        body: JSON.stringify({ priority })
      }),
      `Priority set to ${priority}`
    );
  }

  const inputClass =
    'w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors';
  const buttonClass =
    'bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-medium rounded-md px-5 py-2.5 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors disabled:opacity-50';
  const labelClass = 'block text-[11px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400 mb-2';

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 mb-6">
      <h2 className="text-[11px] uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400 mb-5">
        Admin panel
      </h2>

      {error && (
        <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 mb-5 rounded-md">
          {error}
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {/* priority: can be changed at any stage */}
        <div>
          <label className={labelClass}>Priority</label>
          <select value={issue.priority} onChange={handlePriority} disabled={loading} className={inputClass}>
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <p className={labelClass}>Assigned to</p>
          <p className="text-sm text-stone-900 dark:text-stone-100 py-2.5">
            {currentAssignee ? currentAssignee.name : issue.assigned_to ? `User #${issue.assigned_to}` : 'Nobody yet'}
          </p>
        </div>
      </div>

      {/* Step 1: verify. Once done it collapses into a "Verified" line */}
      <div className="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800">
        <StepHeading number={1} title="Verify report" done={!canVerify} />
        {canVerify ? (
          <div className="flex flex-col sm:flex-row gap-3 sm:pl-9">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comment (optional), e.g. Confirmed on site"
              className={inputClass}
            />
            <button onClick={handleVerify} disabled={loading} className={`${buttonClass} shrink-0`}>
              {loading ? 'Saving...' : 'Verify issue'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-stone-500 dark:text-stone-400 sm:pl-9">This report has been checked and verified.</p>
        )}
      </div>

      {/* Step 2: assign. Always visible, but locked until step 1 is done (and after resolution) */}
      <form onSubmit={handleAssign} className="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800">
        <StepHeading
          number={2}
          title={issue.assigned_to ? 'Reassign to employee' : 'Assign to employee'}
          done={false}
          locked={!canAssign}
        />
        {/* a disabled fieldset disables every input and button inside it at once */}
        <fieldset disabled={!canAssign || loading} className={`sm:pl-9 transition-opacity ${canAssign ? '' : 'opacity-50'}`}>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              className={`${inputClass} disabled:cursor-not-allowed`}
            >
              <option value="">Select an employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id} disabled={emp.id === issue.assigned_to}>
                  {emp.name} ({emp.email}){emp.id === issue.assigned_to ? ' · current' : ''}
                </option>
              ))}
            </select>
            <button type="submit" disabled={!employeeId} className={`${buttonClass} shrink-0 disabled:cursor-not-allowed`}>
              {loading ? 'Saving...' : issue.assigned_to ? 'Reassign' : 'Assign'}
            </button>
          </div>
        </fieldset>
        <p className="text-xs text-stone-400 mt-2 sm:pl-9">
          {issue.status === 'REPORTED' && 'Unlocks once the report is verified.'}
          {issue.status === 'RESOLVED' && 'Resolved issues cannot be reassigned.'}
          {issue.status === 'IN_PROGRESS' && 'Reassigning moves the issue back to ASSIGNED.'}
        </p>
      </form>
    </div>
  );
}

export default AdminPanel;
