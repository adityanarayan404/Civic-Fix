// One-click demo logins so recruiters can try every role without signing up.
// These are deliberately public: demo-only accounts with no real data.
// When deploying, point these at the dedicated demo accounts in the cloud database.
export const DEMO_ACCOUNTS = {
  CITIZEN: { email: 'test2@gmail.com', password: 'test123' },
  EMPLOYEE: { email: 'employee3@gmail.com', password: 'test123' },
  ADMIN: { email: 'admin3@gmail.com', password: 'test123' }
};

// True when the logged-in user is one of these demo accounts (shows the role switcher)
export function isDemoUser(user) {
  return Object.values(DEMO_ACCOUNTS).some((account) => account.email === user?.email);
}
