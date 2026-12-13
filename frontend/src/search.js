import { typeLabel } from './issueTypes';

// True if the search text appears in any of the issue's text fields (case-insensitive).
// Shared by All Issues and the admin Dashboard.
export function matchesSearch(issue, search) {
  if (!search) return true;
  // typeLabel means "manhole" or a custom "bus shelter" type is searchable too
  const text = [issue.description, issue.address, typeLabel(issue), issue.reported_by, `#${issue.id}`]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return text.includes(search.toLowerCase());
}
