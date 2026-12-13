import { ISSUE_CATEGORIES } from '../issueTypes';

// "All types" + every type grouped by category. Used on All Issues and the admin Dashboard.
function TypeFilter({ value, onChange, className }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="ALL">All types</option>
      {ISSUE_CATEGORIES.map((group) => (
        <optgroup key={group.category} label={group.category}>
          {group.types.map((t) => (
            <option key={t.value} value={t.value}>
              {t.value === 'OTHER' ? 'Other' : t.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

export default TypeFilter;
