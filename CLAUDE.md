# CLAUDE.md — CivicFix

This file gives Claude Code full context on the CivicFix project: what it is, what is built, what changed recently, how the developer wants to work, and what comes next. Read it fully before making changes.

Last updated: 16 Nov 2026

---

## 1. About the developer (read this first)

- Aditya Narayan, B.Tech CSE student (5th semester), building CivicFix as a portfolio project for SWE internship interviews.
- He must be able to **explain every line** in an interview. Code must stay simple, readable and explainable. Avoid clever abstractions, extra libraries or patterns he hasn't seen unless there is a clear reason, and explain that reason.
- **Skill level:**
  - Comfortable: basic JS syntax, `async/await`, Express routes/middleware/`req`/`res`/status codes, basic Git, terminal basics.
  - Conceptually understands (because he built them): REST, JWT auth, bcrypt hashing, DB transactions, RBAC, parameterized queries, 401 vs 403, ownership checks, SQL JOINs, status state machines.
  - Shaky: array methods (`map`/`filter`/`reduce`), destructuring, spread/rest, arrow function nuances, `this`.
  - **Zero** React/frontend experience: no JSX, hooks, props, React Router, Context, forms, CSS frameworks or map libraries yet.
- **Learning approach (decided):** NO separate exercises or practice projects. He learns React only by building the CivicFix frontend. When a new concept appears (e.g. `useState`, `map` for lists, `useEffect`), explain it right there in context, briefly.

### How to work with him
- Explain simply, **one step at a time**. Explain **why**, not just what.
- Short, conversational, friendly "bro" tone.
- **No huge code dumps.** Give small pieces and say exactly **which file and where** to put them (e.g. "below line X", "inside the `try` block, at the top").
- Give **exact steps to run and test** (terminal commands, Postman steps, what to click in the browser, the expected result). For Postman, one test per message, with the expected status code and body.
- If he makes a mistake, **explain the mistake**; don't silently replace his code.
- **Flag weak, outdated or non-production choices** honestly instead of agreeing blindly.
- When a test returns a red status code that was the *expected* result (400/403/404/409), say clearly that it is a pass. Postman's built-in AI suggests "fixes" for these; tell him to decline them.

### Working agreement (decided 13 Oct 2026, applies to frontend AND backend)
1. Claude explains the concept, gives the code, and says exactly which file/folder and where it goes.
2. Aditya types/applies it himself, runs it, and shares his ideas or anything that looks off.
3. Claude says exactly how and where to change things. **Claude never edits project code directly** (reading files to review is fine).
4. After each session, Claude reviews his code and suggests improvements (formatting, naming, structure).
- Suggest typing (not pasting) when a concept is new; pasting is fine for config files.
- Styling: **Tailwind CSS**. Explain each new class the first time it appears.
- HTTP: **fetch** (no Axios), with one small helper that adds the token.
- Exceptions so far: twice on 14 Oct he asked "fix it for me" (a case-only folder/file rename, and a missing `function App() {` wrapper), and Claude did it and explained the change. **Open question to settle next session:** make it the rule that "he tries first; if stuck and says 'fix it', Claude fixes and explains"?
- **(16 Nov 2026) Superseded for the frontend:** Aditya decided Claude now **builds all frontend code directly** — he picks the design direction (reference screenshots/sites) and reviews the result in the browser; no more typing-and-learning loops for React. The explain-first/he-types rule applies to the **backend only**, which he must still be able to explain line by line.
- Naming: component files are PascalCase and match the component (`Home.jsx` → `function Home`); folders are lowercase (`pages`, `components`). Windows ignores case but Vercel (Linux) doesn't, so mismatched import casing breaks only in production.
- Debugging tip already taught: a blank page = a crash; check the browser console (F12) or VS Code's Problems tab.

### Terminal and Git (Windows)
- His VS Code terminal is **Windows PowerShell 5.1**: `&&` does **not** work. Give commands on **separate lines**, one per code block.
- He uses three terminals: **terminal 1** runs the backend (`npm run dev` in `backend/`), **terminal 2** runs the frontend (`npm run dev` in `frontend/`), **terminal 3** is for git in the repo root. Check which folder he is in before giving paths: from `backend/` it is `git add index.js`, from the repo root it is `git add backend/index.js`. Prefer explicit paths (`git add frontend`, `git add backend/index.js`) over `git add .`.
- On Windows, `git add` prints "LF will be replaced by CRLF" warnings. They are harmless (line endings only).
- After a meaningful change, end with a ready-to-use commit, e.g.:
  ```
  git add backend/index.js
  git commit -m "..."
  git push
  ```
- **Restart reminder:** stale servers caused confusing test results several times. **nodemon is installed**: tell him to run `npm run dev` in `backend/` so the server restarts on save. If he uses `node index.js`, remind him to restart (`Ctrl + C`, then `node index.js`) after every backend change.
- Copying URLs from chat into Postman sometimes brings a trailing newline (shows as `↵`, server error mentions `%0A`). Tell him to delete it.

---

## 2. Project overview

**CivicFix** is a civic issue reporting and tracking platform.

- **Citizens** report infrastructure problems (road damage, faulty street lighting, waste, water leakage) with a description, GPS coordinates and a photo, then track the status and full history.
- **Employees** (municipal staff) work on issues assigned to them: move them to IN_PROGRESS and RESOLVED with comments, and upload an "after" photo.
- **Admins** verify reported issues, assign them to employees, and can view the user list.

Issue lifecycle: `REPORTED → VERIFIED → ASSIGNED → IN_PROGRESS → RESOLVED` (enforced by the backend, see section 6).

GitHub: https://github.com/adityanarayan404/Civic-Fix (public, branch `main`)

---

## 3. Tech stack

| Layer | Choice | Status |
|---|---|---|
| Backend | Node.js + Express 5 | Complete |
| Database | MySQL 8 (local, MySQL Workbench), database `civicfix` | Complete |
| Auth | JWT (`jsonwebtoken`) + `bcrypt` | Complete |
| Images | Cloudinary + Multer (`multer-storage-cloudinary`) | Complete |
| Dev tooling | nodemon (`npm run dev`) | Installed |
| Frontend | React 19 with **Vite 8** (plain React, **not** Next.js: no SSR/SEO needed) | Citizen + employee sides complete |
| Styling | **Tailwind CSS v4** via the `@tailwindcss/vite` plugin; `src/index.css` is just `@import "tailwindcss";` | Installed |
| Routing | **React Router v8** (package `react-router`; import from `'react-router'`, not `react-router-dom`) | Installed |
| Auth state | Context API (not Redux; app is small) | Done (`AuthContext` + localStorage) |
| HTTP | **fetch** (built-in) | Done (`src/api.js`: `apiFetch` JSON + JWT, `apiUpload` FormData) |
| Maps | Mapbox or Google Maps (undecided) | Planned |
| Deploy | Vercel (frontend) + Render (backend) + TiDB Cloud Starter (DB) | **Live** (15 Dec 2026): https://civic-fix-app.vercel.app |

Do **not** use `create-react-app` (deprecated). Node version on his machine: v24.

---

## 4. Folder structure

```
civic fix/                     ← repo root (Git initialized here)
  README.md                    ← recruiter-facing README (pushed)
  CLAUDE.md                    ← this file
  backend/
    config/
      db.js                    ← mysql2 connection pool (also loads dotenv)
      cloudinary.js            ← Cloudinary config + multer storage (jpg/jpeg/png, folder "civicfix")
    middleware/
      auth.js                  ← verifyToken, requireRole
    index.js                   ← Express app; ALL routes live here (not split into modules yet)
    .env                       ← secrets (gitignored)
    .gitignore                 ← node_modules, .env
    package.json / package-lock.json   ← scripts: "start" (node), "dev" (nodemon)
  frontend/                    ← Vite + React app (own .gitignore, node_modules excluded)
    index.html                 ← <title>CivicFix</title>, custom favicon.svg (dark square, serif C, amber dot)
    vite.config.js             ← plugins: [react(), tailwindcss()]
    public/
      hero.jpg                 ← landing background (highway in hills, compressed to ~370KB)
      report-bg.jpg            ← Report Issue background (road crew, ~435KB)
    src/
      main.jsx                 ← <BrowserRouter> + <AuthProvider>; applies saved dark theme before render
      App.jsx                  ← routes: /, /issues, /issues/:id, /my-issues, /report, /my-tasks, /login, /register, *
      api.js                   ← apiFetch (JSON + Authorization header) and apiUpload (FormData, no Content-Type)
      index.css                ← tailwind + Google Fonts (Cormorant Garamond serif, Inter sans) + dark custom-variant (.dark on <html>) + fade-up animation
      context/
        AuthContext.jsx        ← user state, login/logout, token + user in localStorage
      components/
        Navbar.jsx             ← role-based links (citizen: My Issues/Report; employee: My Tasks) + dark-mode toggle
        LoginForm.jsx          ← shared by Home card and /login; role tabs (Citizen/Employee/Admin) with post-login role check
        PasswordInput.jsx      ← eye toggle (open eye = visible)
        IssueCard.jsx, SkeletonCard.jsx, StatusBadge.jsx
        EmployeePanel.jsx      ← staff panel on issue detail (start work / resolve + comment + after photo)
      pages/
        Home.jsx               ← single-screen portal landing: photo bg, serif headline, 3 frosted step cards, login card (CPGRAMS-inspired)
        Issues.jsx             ← grid + status/type filters + "Near me" Haversine distance sort
        IssueDetail.jsx        ← photos, Google Maps link, timeline (synthesized "Reported" entry from created_at), staff panel
        MyIssues.jsx, MyTasks.jsx, ReportIssue.jsx (GPS + photo w/ preview), Login.jsx, Register.jsx (auto-login after), NotFound.jsx
```

Local path on his Windows machine: `C:\Users\adity\Desktop\civic fix\` (the space in the name means paths need quotes in the terminal).

Ports: backend `http://localhost:5000`, Vite dev server `http://localhost:5173`.

---

## 5. Database schema (`civicfix`)

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,          -- bcrypt hash
  role VARCHAR(20) DEFAULT 'CITIZEN'       -- CITIZEN / EMPLOYEE / ADMIN
);

CREATE TABLE issues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,                    -- reporter
  type VARCHAR(50) NOT NULL,               -- 20 types, see frontend/src/issueTypes.js; OTHER uses custom_type
  custom_type VARCHAR(100) NULL,           -- citizen's own words when type = OTHER (added 15 Dec 2026)
  description TEXT,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  address VARCHAR(255) NULL,               -- readable address + landmark (added 13 Dec 2026)
  image_url TEXT,                          -- citizen's "before" photo
  resolved_image_url TEXT,                 -- staff "after" photo (added 13 Oct 2026)
  priority VARCHAR(20) DEFAULT 'MEDIUM',   -- LOW / MEDIUM / HIGH / CRITICAL (no route sets it yet)
  status VARCHAR(30) DEFAULT 'REPORTED',
  assigned_to INT NULL,                    -- current assignee (added 13 Oct 2026)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

CREATE TABLE issue_updates (               -- audit trail (status changes AND assignments)
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  updated_by INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issues(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
);

CREATE TABLE assignments (                 -- history of every assignment
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  employee_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issues(id),
  FOREIGN KEY (employee_id) REFERENCES users(id)
);
```

Design decisions (interview points):
- `VARCHAR` instead of `ENUM` for status/priority/role, so new values don't need an `ALTER TABLE`. Validation happens in the app.
- **Current state + history pattern, used twice:**
  - `issues.status` = current state, `issue_updates` = full history.
  - `issues.assigned_to` = current assignee, `assignments` = full history.
  - Both pairs are kept in sync with **transactions**.
- Separate `image_url` / `resolved_image_url` so a staff upload never overwrites the citizen's evidence photo.
- `DECIMAL(10,7)` for coordinates to avoid float rounding.

---

## 6. Backend API (current)

Base URL: `http://localhost:5000`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Route | Access | Notes |
|---|---|---|---|
| GET | `/` | Public | Health check |
| POST | `/api/auth/register` | Public | Body: `name, email, password`. **Role is always `CITIZEN`** (role in body is ignored) |
| POST | `/api/auth/login` | Public | Returns `{ message, token, user: { id, name, email, role } }`. JWT payload `{ id, role }`, expires `1d` |
| GET | `/api/users` | `verifyToken` + `requireRole('ADMIN')` | id, name, email, role (no password) |
| POST | `/api/issues` | `verifyToken` | Body: `type, description, latitude, longitude, address` (address optional; frontend geocodes it via OpenStreetMap Nominatim). `user_id` comes from `req.user.id`, never the body |
| GET | `/api/issues` | Public | All issues, JOIN users for `reported_by`, newest first |
| GET | `/api/issues/mine` | `verifyToken` | Citizen's own issues (`WHERE user_id = req.user.id`), newest first. Returns `[]` if none |
| GET | `/api/issues/assigned` | `verifyToken` + `requireRole('EMPLOYEE')` | Employee's current tasks (`WHERE assigned_to = req.user.id`). Admins get 403 |
| GET | `/api/issues/:id` | Public | 404 if not found |
| GET | `/api/issues/:id/history` | Public | Timeline from `issue_updates`, JOIN users for updater name, oldest first |
| GET | `/api/notifications` | `verifyToken` | Added 15 Dec 2026 (navbar bell). Latest 20 `issue_updates` on issues the user reported, plus ASSIGNED rows on issues assigned to them, excluding their own actions. Tested: no token 401, citizen 200 (13), employee 200 (3) |
| PATCH | `/api/issues/:id/status` | `verifyToken` + `requireRole('EMPLOYEE','ADMIN')` + rules below | Updates `issues.status` + inserts `issue_updates` in one **transaction**; `updated_by = req.user.id` |
| PATCH | `/api/issues/:id/priority` | `verifyToken` + `requireRole('ADMIN')` | Added 16 Nov 2026. Validates LOW/MEDIUM/HIGH/CRITICAL → else **400**; 404 if issue missing. **Not yet Postman-tested**; gets its UI in Phase 6 |
| POST | `/api/issues/:id/assign` | `verifyToken` + `requireRole('ADMIN')` + rules below | One **transaction**: insert `assignments`, set `status = 'ASSIGNED'` and `assigned_to`, insert `issue_updates` (comment `"Assigned to <name>"`) |
| POST | `/api/issues/:id/image` | `verifyToken` + `requireIssueOwnerOrStaff` + `upload.single('image')` | multipart/form-data, field `image`. Citizen → `image_url`; EMPLOYEE/ADMIN → `resolved_image_url`. The response key is `image_url` in both cases |

**Route order matters:** `/api/issues/mine` and `/api/issues/assigned` are defined **above** `/api/issues/:id`, otherwise Express matches `mine` as an `:id`.

### Status rules (`PATCH /status`)
A `nextStatus` lookup table above the route defines the only allowed next step:
```js
const nextStatus = { REPORTED: 'VERIFIED', ASSIGNED: 'IN_PROGRESS', IN_PROGRESS: 'RESOLVED' };
```
Checks, in order, before the transaction:
1. Issue exists → else **404**.
2. `nextStatus[currentStatus] === status` → else **400** `Cannot change status from X to Y` (also rejects invalid or missing status values).
3. VERIFIED can only be set by ADMIN → else **403** `Only admins can verify issues`.
4. An EMPLOYEE can only update issues where `assigned_to === req.user.id` → else **403** `You can only update issues assigned to you`. Admins can update any issue.

VERIFIED → ASSIGNED only happens through `/assign`, never through `PATCH /status`.

### Assignment rules (`POST /assign`)
Checks, in order, before the transaction:
1. Issue exists → else **404**.
2. `employee_id` belongs to a user with role EMPLOYEE → else **400**.
3. Issue is not REPORTED → else **400** `Issue must be verified before it can be assigned`.
4. Issue is not RESOLVED → else **400** `Resolved issues cannot be reassigned`.
5. Not already assigned to that same employee → else **409** `Issue is already assigned to this employee` (uses `Number(employee_id)` because of `===`).

Reassigning an IN_PROGRESS issue to a different employee is allowed and sets the status back to ASSIGNED.

### Middleware

`backend/middleware/auth.js`:
- `verifyToken`: reads `Authorization: Bearer <token>`, verifies it with `JWT_SECRET`, sets `req.user = { id, role }`. Returns 401 `"No token provided"` or `"Invalid or expired token"`.
- `requireRole(...roles)`: returns 403 `"You do not have permission to do this"` if `req.user.role` is not allowed.

`requireIssueOwnerOrStaff` (defined in `index.js`, above the image route):
- Looks up `issues.user_id` for `req.params.id`. Returns 404 if the issue doesn't exist.
- Allows the request if the user owns the issue, or is EMPLOYEE/ADMIN. Otherwise returns 403 `"You can only add images to your own issues"`.
- It runs **before** `upload.single`, so rejected requests never upload to Cloudinary.

### `.env` keys (backend)
`DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET`

---

## 7. Security and correctness work done (all tested in Postman)

1. **Issue creation:** auth required; `user_id` taken from the token. Tested by sending `user_id: 999` in the body; the saved row had the real id (8).
2. **Register privilege escalation:** `role` removed from the body, `'CITIZEN'` hardcoded. Tested with `"role": "ADMIN"`; the login response showed CITIZEN.
3. **Image upload:** auth + ownership/staff check before upload. Tested: no token 401, non-owner citizen 403, owner 200.
4. **User list:** admin only. Tested: no token 401, citizen 403, admin 200.
5. **Photo overwrite (13 Oct):** staff uploads go to `resolved_image_url`. Tested: test2 then admin3 uploaded to issue 4; both URLs kept.
6. **My Issues / My Tasks (13 Oct):** `/mine` (tested 200 with own issues, `[]` for a user with none, 401 without a token) and `/assigned` (tested 200 for employee3, 403 for admin and citizen).
7. **Duplicate assignments (13 Oct):** found while testing (issue 4 was assigned to employee3 twice). Fixed with `assigned_to` + validation. Tested: same assignment again 409, non-existent issue 404, list shows the issue once.
8. **Status lifecycle (13 Oct):** tested on issues 4 and 5: repeat step 400, assign before verify 400, employee verify 403, admin verify 200, assign 201, employee IN_PROGRESS → RESOLVED 200.
9. **Audit trail for assignments (13 Oct):** assignments now appear in `/history` ("Assigned to Employee Three"). Tested on issue 5.

Pre-existing protections: bcrypt (10 rounds), parameterized queries everywhere, the same login error for unknown email and wrong password (prevents enumeration), the password never selected in user queries, and correct 401 vs 403 usage.

Known JWT trade-off: the role is embedded in the token, so a role change only takes effect after the user logs in again.

---

## 8. Test data (local DB)

| Email | Password | Role | Notes |
|---|---|---|---|
| test2@gmail.com | test123 | CITIZEN | user id 8; reported issues 4 and 5 |
| hacker@gmail.com | test123 | CITIZEN | used for negative tests |
| admin3@gmail.com | test123 | ADMIN | user id 10; promoted via SQL |
| employee3@gmail.com | test123 | EMPLOYEE | user id 11; promoted via SQL |
| testuser@gmail.com | unknown | CITIZEN | password forgotten |
| employee2@gmail.com / admin2@gmail.com | unknown | EMPLOYEE / ADMIN | older test accounts |

Issues:
- **Issue 4** (POTHOLE): RESOLVED, `assigned_to` 11, has both photos. Its history has 3 IN_PROGRESS rows (2 extra rows from testing on a stale server) and no ASSIGNED row (it was assigned before that was logged). It also has 2 rows in `assignments`. Harmless test data.
- **Issue 5** (STREET_LIGHT): ASSIGNED to employee 11, with clean VERIFIED + ASSIGNED history. Good for testing the employee flow (IN_PROGRESS → RESOLVED).

The original 4 seed users (inserted manually with plaintext passwords) **cannot log in**.

To create staff: register normally, then run `UPDATE users SET role = 'EMPLOYEE' WHERE email = '...';` and log in again.

Tokens last 1 day; he keeps them in a Notepad file labelled by user.

Test uploads have created extra images in Cloudinary (`civicfix/` folder). They are harmless and can be cleaned later.

---

## 9. Other completed work

- **README.md** at the repo root: professional, recruiter-facing, one emoji per section heading only. It has the Problem/Solution, features, tech stack, and Mermaid diagrams (architecture, lifecycle, ER), plus security and roadmap sections. It deliberately has **no code, API tables or setup steps** (his choice). The tagline says "full-stack" while the frontend is in progress; the status note clarifies this.
- The README was uploaded through the GitHub website and then pulled locally.
- **14 Oct 2026 README refresh:** removed the stray upload link, added Vite/Tailwind badges, the lifecycle rules (with transition labels in the diagram), My Issues/My Tasks, before/after photos, `resolved_image_url`/`assigned_to` in the ER diagram, CORS and 400/404/409 in Security, and an updated roadmap. Update the README's roadmap and status note as phases complete.

---

## 10. Current status / where we are

**Phase (15 Dec 2026): Phases 0–6 + 7a done. Phase 7b deployment LIVE: Vercel (frontend) + Render (backend) + TiDB Cloud Starter (MySQL-compatible DB).**

### Live deployment (15 Dec 2026)
- Frontend: https://civic-fix-app.vercel.app (Vercel, root `frontend`, env `VITE_API_URL=https://civic-fix-w4mb.onrender.com`). Pushing to `main` auto-redeploys both Vercel and Render.
- Backend: https://civic-fix-w4mb.onrender.com (Render free, Singapore, root `backend`, build `npm install`, start `npm start`). `FRONTEND_URL=https://civic-fix-app.vercel.app` (CORS verified).
- DB: TiDB Starter instance `civicfix`, Singapore, host `gateway01.ap-southeast-1.prod.aws.tidbcloud.com:4000`, user `49VXjnuLvpXx9Vz.root` (the prefix is required). Copied from local with mysqldump (`--databases civicfix --set-gtid-purged=OFF --no-tablespaces --result-file=...`) and imported with `mysql --ssl-mode=REQUIRED -e "source ..."` (ignore the harmless `cp850` error on the last line; add `--default-character-set=utf8mb4` to avoid it). Live JWT_SECRET is a new random one (differs from local).
- UptimeRobot pings the Render URL every 5 min so it never sleeps.
- Local and cloud DBs are now separate: demo data changes made locally do not appear live.
- Live link added to README (top + status note + roadmap) and to his resume (15 Dec 2026; all 9 resume PDF links verified).
- Remaining: Aditya's own click-through on the live site (report with photo, employee start/resolve, admin dashboard); optionally delete junk accounts (hacker@, old plaintext seed users 1–4) from the LIVE DB, since anyone using the demo admin can see Admin → Users.

### Deployment decisions (15 Dec 2026)
- **Aiven is out:** it stopped creating free MySQL services on 6 Nov 2026 and deletes the rest on 21 Dec 2026. Using **TiDB Cloud Starter** (free, no card, 5 GiB; MySQL-compatible; no stored procedures/triggers, which CivicFix doesn't use).
- Code is deploy-ready: `frontend/src/api.js` reads `VITE_API_URL` (fallback localhost:5000); `frontend/vercel.json` SPA rewrite; `backend/index.js` CORS reads `FRONTEND_URL`, `PORT` from env; `backend/config/db.js` reads `DB_PORT` and enables verified TLS when `DB_SSL=true`.
- Render env vars to set: `DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL=true, JWT_SECRET (new, long, random), CLOUDINARY_*, FRONTEND_URL`. Vercel: `VITE_API_URL` = Render URL.
- Render free tier sleeps after 15 min: solved with an UptimeRobot ping every 5 min.
- Demo data lives in the local DB (9 issues with CC0 photos on Cloudinary, mixed statuses; Employee Three has 3 open + 3 resolved tasks). Copy it to TiDB with mysqldump, then point `frontend/src/demoAccounts.js` at the demo accounts.
- Also added 15 Dec: one-click demo login, navbar profile menu, count badges, demo role switcher, notification bell (`GET /api/notifications`), About page, My Tasks open-first sections.

### Update 13 Dec 2026
- Phase 6 built: `/admin` dashboard (status count cards, filters, search, next-step column), `AdminPanel` on issue detail (verify, assign/reassign, priority), `/admin/users`. Admins land on `/admin` after login. Priority route tested: 200 / 400 / 404.
- Report by typed address: `src/geocode.js` (OpenStreetMap Nominatim, plain fetch so the JWT is never sent to a third party) + landmark field. Backend: `issues.address` column + `POST /api/issues` saves it.
- Phase 7a: Leaflet + react-leaflet (OpenStreetMap tiles, `src/mapConfig.js`): `/map` page (status-coloured CircleMarkers, legend filter), tap-to-pick `LocationPicker` on Report Issue.
- Also: mobile hamburger navbar (links from one `getLinks(user)` list), `ToastContext` notifications, search (`src/search.js`) on All Issues + Dashboard, "Load more" (9 per page), `/profile`, landing shows a fixed "100+ issues reported".
- 20 issue types in 6 groups in `src/issueTypes.js` (`typeLabel()` everywhere; `TypeFilter` component). `OTHER` sends `custom_type`. **Done 15 Dec 2026:** `issues.custom_type` column + saved by `POST /api/issues` (tested end to end).
- Deploy plan: seed the cloud DB with 100+ realistic demo issues so the landing number is true; include `address` (and `custom_type`) columns in the cloud schema.
- Git history was rewritten on 13 Dec 2026 to remove Claude co-author trailers (force-pushed). Old hashes mentioned above (`9b1127a`, `9b5b4ba`, `a196d48`, `017430e`, `a88bf42`, `5791bbc`) no longer exist; latest commit is `1c311d2`. The GitHub Contributors list now shows only Aditya.
- **Git rule (13 Dec 2026):** Claude never runs `git add/commit/push` and never adds attribution trailers. After changes, give Aditya the commands; he commits and pushes himself.

### Next session starts with
1. (Optional cleanup) `git branch -D backup-before-rewrite` (local backup of the pre-rewrite history).
2. Backend for "Something else" issue type: `ALTER TABLE issues ADD COLUMN custom_type VARCHAR(100) NULL AFTER type;` + add `custom_type` (3rd position, `custom_type || null`) to the `POST /api/issues` INSERT.
3. Phase 7b deployment. Aditya creates free accounts first: **Aiven** (MySQL), **Render** (backend), **Vercel** (frontend). Then:
   - Cloud DB: create the 4 tables (with `address` + `custom_type`), test accounts, 100+ seeded demo issues around Kolkata.
   - `backend/index.js`: `const PORT = process.env.PORT || 5000;` and CORS allowing the Vercel URL.
   - `backend/config/db.js`: DB port + SSL options for Aiven.
   - `frontend/src/api.js`: `API_URL` from `import.meta.env.VITE_API_URL`.
   - `frontend/vercel.json`: SPA rewrite to `index.html` (otherwise refreshing `/issues/4` 404s).
   - Render free tier sleeps after 15 min idle (first request ~30-50 s); warn before demos.
   - Then test the full lifecycle on the live URL and add the live link to the README.

### Where we stopped (16 Nov 2026)
- Phases 2–5 built by Claude directly under the new frontend agreement (see Working agreement): auth (AuthContext + localStorage, shared LoginForm with Citizen/Employee/Admin role tabs + post-login role check), portal-style single-screen landing (photo background, 3 frosted step cards, login card), All Issues (status/type filters + "Near me" Haversine sort with distances on cards), Issue detail (photos, map link, timeline, employee staff panel), My Issues, Report Issue (GPS + Cloudinary upload), My Tasks, full **dark mode** (navbar toggle, `.dark` class on `<html>`, localStorage, system default), polish (compressed images, custom favicon, skeleton loaders, hover/fade animations).
- Backend addition: `PATCH /api/issues/:id/priority` (admin, validates LOW/MEDIUM/HIGH/CRITICAL). **Not yet Postman-tested.**
- Design settled: light "government portal" style (CPGRAMS layout inspiration), Cormorant Garamond serif headings + Inter body, stone palette, tracked-out uppercase labels, photo backgrounds on Home (`hero.jpg`) and Report (`report-bg.jpg`), plus full dark variant.
- Commits pushed: `9b1127a` (priority route + PROJECT_HANDOFF.md), `9b5b4ba` (Phases 2–4), `a196d48` (Phase 5 + dark mode + polish), plus the README/CLAUDE.md refresh after that.
- Citizen demo flow for recruiters: land → role tabs → login → browse (skeletons, filters, Near me) → issue 4 detail (before/after photos + timeline) → report an issue with GPS + photo → logout → employee login → My Tasks → staff panel.
- **Next session starts with:** Phase 6 Admin — dashboard (counts + filters), verify button, assign panel (employee dropdown from `GET /api/users`), priority UI (and that first Postman/UI test of the priority route). Then Phase 7: map view, deployment (Vercel + cloud MySQL; add the Vercel URL to CORS).

Frontend planning (agreed): **one React app** with role-based navbar/pages, not separate apps per role.

| Role | Pages |
|---|---|
| Guest | Home, Login, Register, Issues list, Issue detail (public, for transparency) |
| Citizen | Report Issue (mobile-first), My Issues (`/mine`), Issue detail |
| Employee | My Tasks (`/assigned`), Issue detail + update panel (status, comment, after photo) |
| Admin | Dashboard (all issues, filters, counts), Issue detail + admin panel (verify, assign, later priority), Users, later Map |

The **Issue detail page is shared by all roles**, with extra panels depending on the role.

### Frontend plan (agreed 13 Oct 2026): phases, one working screen at a time
Every phase ends with something clickable in the browser and a commit. **Phases 0–5 are done; 6 and 7 remain.**

| # | Phase | What gets built | React concepts introduced |
|---|---|---|---|
| 0 | **Setup** | Check `npm run dev` in `frontend/` works (→ `http://localhost:5173`); install and configure Tailwind; clean the Vite demo code; **backend CORS** (see below); commit | Project structure: `index.html` → `main.jsx` → `App.jsx` |
| 1 | **Skeleton** | Navbar + placeholder pages wired with React Router | Components, JSX, props, routing |
| 2 | **Auth** | Login/Register forms, AuthContext, token in localStorage (explain the trade-off), role-based navbar, fetch helper that adds the `Authorization` header | `useState`, forms/events, Context, localStorage |
| 3 | **Reading data** | Issues list, Issue detail (both photos + timeline; show "Reported" from `created_at`, since creation doesn't write to `issue_updates`) | `useEffect` + fetch, `.map()` lists, loading/error states, URL params |
| 4 | **Citizen** | Report Issue (type dropdown, description, GPS via `navigator.geolocation`, photo): `POST /api/issues`, then `POST /api/issues/:id/image` with FormData. My Issues (`/mine`) | Controlled forms, geolocation, FormData |
| 5 | **Employee** | My Tasks (`/assigned`), update panel on Issue detail (only offer the allowed next status) | Role-based conditional rendering |
| 6 | **Admin** | Dashboard (filters, counts), verify + assign panel (employee dropdown from `GET /api/users` filtered to EMPLOYEE). **Add the priority route here** (Gap #3, deferred on purpose): `PATCH /api/issues/:id/priority`, admin only, validate LOW/MEDIUM/HIGH/CRITICAL | `.filter()`, API-driven dropdowns |
| 7 | **Polish** | Design pass, map view (Mapbox or Google Maps, undecided), deployment | — |

**Backend CORS:** done and confirmed working with real browser `fetch` (Phase 2 login). When deploying, add the Vercel URL to the allowed `origin`.

**Design:** settled (16 Nov 2026) — see "Where we stopped". Keep new screens consistent with the portal style and include dark variants for everything.

### UI/design approach (agreed)
- Show 2–3 reference directions instead of designing from a blank slate. He decides color (civic blue/green), layout (cards vs tables) and tone.
- **Mobile-first** for citizen screens (people report from phones).
- Build screen by screen, render it, iterate on real feedback.

---

## 11. Backlog / tech debt (flag when relevant, don't force now)

- Priority route: backend **done** (16 Nov 2026); still needs a Postman test and its admin UI (Phase 6).
- Compress any future background photos the same way (PowerShell System.Drawing resize to 1920w, JPEG quality ~78).
- Add `backend/.env.example` with dummy values.
- Admin endpoint to change user roles (instead of manual SQL).
- Input validation layer for `POST /api/issues` (allowed `type` values, lat/lng ranges, required fields).
- Issue creation doesn't insert a REPORTED row into `issue_updates`; the timeline starts at VERIFIED.
- `require('dotenv').config()` only runs in `config/db.js` and `config/cloudinary.js`; `JWT_SECRET` works because `db.js` is required first. Move it to the top of `index.js` to make this explicit.
- `const bcrypt = require('bcrypt')` sits in the middle of `index.js`; move it to the top with the other requires.
- Split `index.js` into route/controller modules.
- Automated tests.
- `CivicFix_Project_Context.md` (his older handoff doc) is outdated. This CLAUDE.md supersedes it.
- GitHub "About" description/topics: suggested; may not be filled in yet.

---

## 12. Interview talking points earned so far

- Never trust the client for identity: ids and roles come from the verified JWT.
- Authentication (401) vs authorization (403), both tested; plus 400 (bad input), 404 (missing), 409 (conflicts with current state).
- Ownership checks on top of role checks (image upload; employees can only update their assigned issues).
- Middleware ordering: checks run before side effects (Cloudinary upload, DB writes).
- Transactions keep `issues` consistent with `issue_updates` and `assignments`.
- The current-state + history pattern, applied to both status and assignments.
- The issue lifecycle as a state machine, enforced with a lookup table.
- Found real bugs by planning screens and testing: photo overwrite, duplicate assignments, assignments missing from the audit trail.
- Express route order: specific routes (`/mine`) above parameterized ones (`/:id`).
- VARCHAR vs ENUM reasoning; current state vs audit trail.
- JWT stateless trade-off (role changes need a re-login).
- Prevented privilege escalation on registration.
- Frontend (from Phases 2–5): localStorage vs httpOnly-cookie trade-off for the JWT; UI hides actions but the backend enforces them (My Issues link vs `/mine` token check); two fetch helpers because FormData must not send `Content-Type: application/json`; Haversine distance sort client-side now, same formula in SQL when data grows; dark mode via a `.dark` class with a Tailwind custom variant; shared components (LoginForm used on landing + /login) so there is one source of truth.
