# CivicFix: Full Project Context

> Context file for an AI assistant (Claude app). It describes the whole CivicFix project: what it is, how it is built, every technical decision, what was done, and what is left.
> Owner: Aditya Narayan, 3rd-year B.Tech CSE student (IEM Kolkata), preparing for SWE internship interviews. Last updated: 19 Dec 2026.

---

## 1. What CivicFix is

A civic issue reporting and tracking platform.

**The problem:** in most cities, when you complain about a pothole, garbage or a broken street light, the complaint disappears. You never find out whether anyone is working on it. Staff, for their part, receive vague reports without a clear location or evidence.

**The solution:** citizens report an issue with a photo and its exact location. An admin verifies it and assigns it to a municipal employee. The employee resolves it and uploads an "after" photo. Every step is recorded on a public timeline.

**Three roles:**

| Role | Can do |
|---|---|
| **Citizen** | Register/login, report issues (GPS, typed address or tap on a map, plus a photo), see "My Issues", track the status timeline, get notifications |
| **Employee** | See "My Tasks" (only issues assigned to them), start work (IN_PROGRESS), resolve (RESOLVED) with a comment and an "after" photo |
| **Admin** | Dashboard with counts and filters, verify issues, set priority, assign/reassign to employees, view the user list |

**Issue lifecycle (enforced by the server):**
`REPORTED → VERIFIED → ASSIGNED → IN_PROGRESS → RESOLVED`

**Links**
- Live site: https://civic-fix-app.vercel.app (one-click demo logins for all 3 roles)
- Backend API: https://civic-fix-w4mb.onrender.com
- GitHub: https://github.com/adityanarayan404/Civic-Fix (public, branch `main`)

---

## 2. Tech stack

### Frontend
- **React 19** + **Vite 8** (plain React SPA, not Next.js: no SSR/SEO needed)
- **React Router v8** (package `react-router`)
- **Tailwind CSS v4** (via `@tailwindcss/vite`), with full light and dark themes (`.dark` class on `<html>`, saved in localStorage)
- **Context API**: `AuthContext` (user + token in localStorage), `ToastContext` (toast notifications)
- **Leaflet + react-leaflet** with **OpenStreetMap** tiles (map view, tap-to-pick location)
- **OpenStreetMap Nominatim** for address search and reverse geocoding (plain fetch, so the JWT is never sent to a third party)
- **fetch** API (no Axios): `apiFetch` (JSON + `Authorization` header) and `apiUpload` (FormData, no Content-Type header)
- Fonts: Cormorant Garamond (serif headings) + Inter (body). Style: "government portal" look (inspired by CPGRAMS), stone palette.
- Hosted on **Vercel**

### Backend
- **Node.js + Express 5**: REST API (all routes in `backend/index.js`)
- **MySQL** via **mysql2** (promise pool, parameterized queries, transactions)
- **jsonwebtoken** (JWT auth, payload `{ id, role }`, expires in 1 day)
- **bcrypt** (password hashing, 10 rounds)
- **Multer + multer-storage-cloudinary + Cloudinary** (image uploads; jpg/jpeg/png; folder `civicfix`)
- **cors**, **dotenv**, **nodemon** (dev)
- Hosted on **Render** (free tier, Singapore)

### Database
- **MySQL 8** locally (MySQL Workbench)
- **TiDB Cloud Starter** in production (MySQL-compatible, free, Singapore, TLS)

### Tools
Git/GitHub, Postman (API testing), VS Code, UptimeRobot (pings the API every 5 min so the Render free tier never sleeps)

---

## 3. Architecture

```
Browser ──▶ React app (Vercel, static files)
                │  fetch + JWT, HTTPS, JSON
                ▼
          Express REST API (Render)  ── all rules live here
           │ SQL over TLS        │ image upload
           ▼                     ▼
   MySQL (TiDB Cloud)       Cloudinary (photos)

Browser ──▶ OpenStreetMap (map tiles + Nominatim geocoding), directly
```

- The frontend holds no data and no secrets. It finds the API through the env var `VITE_API_URL`.
- The backend enforces every rule (auth, roles, ownership, lifecycle). The UI hides buttons only for UX.
- Photos live on Cloudinary. The DB stores only the URLs. This is necessary because Render's free servers have temporary disks.

### Request trace: "citizen reports an issue"
1. React sends `POST /api/issues` (JSON: type, custom_type, description, latitude, longitude, address) with `Authorization: Bearer <token>`.
2. `verifyToken` verifies the JWT and sets `req.user = { id, role }`.
3. The row is inserted with `user_id = req.user.id`, never from the body. The response returns the new id.
4. React sends `POST /api/issues/:id/image` as FormData (field `image`).
5. Middleware order: `verifyToken` → `requireIssueOwnerOrStaff` → `upload.single('image')`. Checks run before the upload, so rejected requests never reach Cloudinary.
6. The Cloudinary URL is saved to `image_url` (citizen) or `resolved_image_url` (staff).

---

## 4. Database schema (database `civicfix`)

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
  type VARCHAR(50) NOT NULL,               -- 20 types + OTHER
  custom_type VARCHAR(100) NULL,           -- citizen's own words when type = OTHER
  description TEXT,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  address VARCHAR(255) NULL,               -- readable address + landmark
  image_url TEXT,                          -- citizen's "before" photo
  resolved_image_url TEXT,                 -- staff "after" photo
  priority VARCHAR(20) DEFAULT 'MEDIUM',   -- LOW / MEDIUM / HIGH / CRITICAL
  status VARCHAR(30) DEFAULT 'REPORTED',
  assigned_to INT NULL,                    -- current assignee
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

CREATE TABLE issue_updates (               -- audit trail: status changes AND assignments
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

**Design decisions**
- **Current state + history pattern**, used twice:
  - `issues.status` holds the current state, and `issue_updates` holds the full history.
  - `issues.assigned_to` holds the current assignee, and `assignments` holds the full history.
  - Each pair is written in **one transaction**, so the two can never disagree.
- **VARCHAR instead of ENUM** for status, priority, role and type: new values need no `ALTER TABLE`, and validation is done in the app. Growing from 4 to 20 issue types needed no DB change.
- **Separate `image_url` / `resolved_image_url`**, so a staff upload never overwrites the citizen's evidence.
- **DECIMAL(10,7)** for coordinates, which avoids float rounding errors.
- **MySQL over MongoDB:** the data is relational (users ↔ issues ↔ updates ↔ assignments), and the app needs JOINs and transactions.

---

## 5. Backend API

Protected routes need `Authorization: Bearer <token>`.

| Method | Route | Access | Notes |
|---|---|---|---|
| GET | `/` | Public | Health check ("CivicFix backend is alive!") |
| POST | `/api/auth/register` | Public | `name, email, password`. Role is **always CITIZEN** (any role in the body is ignored) |
| POST | `/api/auth/login` | Public | Returns `{ message, token, user: { id, name, email, role } }` |
| GET | `/api/users` | Admin | id, name, email, role (never the password) |
| POST | `/api/issues` | Logged in | `type, custom_type, description, latitude, longitude, address`; `user_id` comes from the token |
| GET | `/api/issues` | Public | All issues + reporter name (JOIN), newest first |
| GET | `/api/issues/mine` | Logged in | The citizen's own issues |
| GET | `/api/issues/assigned` | Employee | The employee's tasks (`assigned_to = req.user.id`) |
| GET | `/api/issues/:id` | Public | 404 if missing |
| GET | `/api/issues/:id/history` | Public | Timeline from `issue_updates` + updater name, oldest first |
| GET | `/api/notifications` | Logged in | Latest 20 updates on the user's issues, plus assignments to them, excluding their own actions |
| PATCH | `/api/issues/:id/status` | Employee/Admin | Lifecycle rules below; transaction: update `issues` + insert `issue_updates` |
| PATCH | `/api/issues/:id/priority` | Admin | LOW/MEDIUM/HIGH/CRITICAL, else 400; 404 if missing |
| POST | `/api/issues/:id/assign` | Admin | Transaction: insert `assignments`, set status ASSIGNED + `assigned_to`, insert `issue_updates` ("Assigned to <name>") |
| POST | `/api/issues/:id/image` | Owner or staff | multipart field `image`. Citizen → `image_url`; staff → `resolved_image_url` |

**Route order:** `/api/issues/mine` and `/api/issues/assigned` are defined **above** `/api/issues/:id`. Otherwise Express would treat "mine" as an id.

### Status rules (`PATCH /status`)
```js
const nextStatus = { REPORTED: 'VERIFIED', ASSIGNED: 'IN_PROGRESS', IN_PROGRESS: 'RESOLVED' };
```
1. The issue exists, else **404**.
2. `nextStatus[current] === requested`, else **400** "Cannot change status from X to Y".
3. Only an ADMIN can set VERIFIED, else **403**.
4. An EMPLOYEE can only update issues assigned to them, else **403**.

VERIFIED → ASSIGNED happens only through `/assign`.

### Assignment rules (`POST /assign`)
1. The issue exists, else **404**.
2. `employee_id` is a user with role EMPLOYEE, else **400**.
3. The issue is not REPORTED, else **400** "must be verified first".
4. The issue is not RESOLVED, else **400**.
5. The issue is not already assigned to the same employee, else **409**.

Reassigning an IN_PROGRESS issue moves it back to ASSIGNED.

### Middleware
- `verifyToken`: reads the Bearer token and verifies it with `JWT_SECRET`. Returns **401** if the token is missing or invalid.
- `requireRole(...roles)`: returns **403** if the user's role is not allowed.
- `requireIssueOwnerOrStaff`: returns 404 if there is no issue, and **403** if the user is a citizen who doesn't own it. It runs **before** the Cloudinary upload.

### Environment variables
- **Backend:**
  - `DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL`
  - `JWT_SECRET`
  - `CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET`
  - `FRONTEND_URL` (CORS origin), `PORT`
- **Frontend:** `VITE_API_URL`
- `db.js` enables verified TLS (`rejectUnauthorized: true`, TLS 1.2+) when `DB_SSL=true`.

---

## 6. Security work (all tested in Postman)

1. **Identity from the token, never from the client:** sent `user_id: 999` in the body, and the saved row still had the real id.
2. **Privilege escalation blocked:** registering with `"role": "ADMIN"` still creates a CITIZEN.
3. **Image upload:** auth + ownership/staff check before upload. No token gives 401, a non-owner gives 403, the owner gives 200.
4. **User list is admin-only:** 401 / 403 / 200 tested.
5. **Photo overwrite bug fixed:** staff uploads go to `resolved_image_url`.
6. **Duplicate assignment bug fixed:** `assigned_to` column + a 409 check.
7. **Assignments now appear in the audit trail.**
8. **Lifecycle enforced:** repeated steps give 400, assigning before verifying gives 400, an employee verifying gives 403.
9. **Pre-existing protections:**
   - bcrypt hashing and parameterized queries everywhere.
   - The same login error for an unknown email or a wrong password (prevents account enumeration).
   - The password is never selected in user queries.
   - Correct use of 401 vs 403, plus 400/404/409.
10. **CORS** only allows the deployed frontend.

**Known trade-offs:**
- The JWT is stored in **localStorage** (simple, but readable by XSS; an httpOnly cookie is safer).
- The role is embedded in the JWT, so a role change only applies after the user logs in again.

---

## 7. Frontend structure (`frontend/src`)

**Pages and routes**
- `/` Home: landing page with a photo background, 3 step cards, a login card and a "100+ issues reported" stat
- `/issues` Issues: grid with search, status/type filters, "Near me" Haversine distance sort, and Load more (9 per page)
- `/issues/:id` IssueDetail:
  - photo(s) on the left and description + location on the right
  - then the role panel, then the timeline
- `/my-issues` MyIssues
- `/report` ReportIssue:
  - "I'm at the spot" (GPS) / "Enter address" (Nominatim search) / tap on the map
  - landmark field, grouped type dropdown, custom type for OTHER, photo preview
- `/my-tasks` MyTasks: open tasks first (sorted by priority), then completed ones
- `/admin` AdminDashboard: clickable status count cards, filters, search, a table and a "next step" column
- `/admin/users` Users: user list with role filters
- `/map` MapView: status-coloured markers; the legend doubles as a filter
- `/profile`, `/about`, `/login`, `/register` (auto-login after registering), and `*` NotFound

**Key components**
- `Navbar`:
  - role-based links with count badges, and a mobile hamburger menu
  - DemoSwitcher, NotificationBell, a GitHub icon and ProfileMenu
- `LoginForm`: role tabs + a one-click "Try the demo" button for each role
- `AdminPanel`:
  - priority select at the top
  - Step 1 "Verify report" → Step 2 "Assign to employee", which stays **locked** (faded, lock icon, disabled `<fieldset>`) until the issue is verified, and locks again once RESOLVED
- `EmployeePanel`: start work / resolve with a comment + an after photo
- `IssueMap`, `LocationPicker` (Leaflet CircleMarkers, so there are no broken marker icons)
- `IssueCard`, `SkeletonCard`, `StatusBadge`, `PriorityBadge`, `TypeFilter`, `PasswordInput`

**Helpers**
- `api.js`, `geocode.js`, `mapConfig.js`
- `issueTypes.js`: 20 types in 6 groups + OTHER, and `typeLabel()`
- `search.js`, `roles.js` (landing page for each role), `demoAccounts.js`, `links.js`, `useClickOutside.js`
- `vercel.json`: SPA rewrite to `index.html`, so refreshing a deep link like `/issues/4` doesn't 404

**Demo accounts** (password `test123`): citizen `test2@gmail.com`, employee `employee3@gmail.com`, admin `admin3@gmail.com`.

---

## 8. Deployment (live since 15 Dec 2026)

| Part | Host | Settings |
|---|---|---|
| Frontend | Vercel | root `frontend`, Vite preset, `VITE_API_URL` = Render URL |
| Backend | Render (free, Singapore) | root `backend`, build `npm install`, start `npm start`, env vars as listed above, `FRONTEND_URL` = Vercel URL |
| Database | TiDB Cloud Starter (Singapore) | port 4000, TLS required; the username has a cluster prefix (`<prefix>.root`) |
| Uptime | UptimeRobot | pings the Render URL every 5 min (the free tier sleeps after 15 min idle) |

- Pushing to `main` auto-redeploys both Vercel and Render.
- The local DB was copied to TiDB with `mysqldump --databases civicfix --set-gtid-purged=OFF --no-tablespaces --result-file=...`, then imported with `mysql --ssl-mode=REQUIRED -e "source ..."`.
- **Aiven was rejected** because it stopped offering free MySQL in Nov 2026.
- Problems hit during deployment, and their fixes:
  - **"Missing user name prefix"** (TiDB needs `<prefix>.root`): fixed `DB_USER` on Render.
  - CORS still allowed only localhost until `FRONTEND_URL` was set.
  - A harmless `cp850` charset error on the last line of the import.
- Local and live databases are **separate**.

---

## 9. Real bugs found and fixed (good interview stories)

1. **Photo overwrite:** a staff "after" upload replaced the citizen's evidence photo. Fixed with a separate `resolved_image_url` column.
2. **Duplicate assignments:** the same issue was assigned twice to the same employee. Fixed with an `assigned_to` column + a 409 check.
3. **Assignments missing from the timeline:** assignments now insert an `issue_updates` row inside the same transaction.
4. **Express route order:** `/mine` was being matched as `/:id`. Fixed by moving specific routes above the parameterized one.
5. **Deployment:** the TiDB username prefix, CORS origin, `PORT` from the environment, and the SPA refresh 404 (`vercel.json`).

---

## 10. Interview talking points

- Never trust the client for identity: ids and roles come from the verified JWT.
- Authentication (401) vs authorization (403); plus 400, 404 and 409.
- Ownership checks layered on top of role checks.
- Middleware order: checks run before side effects (uploads, DB writes).
- Transactions keep current state and history consistent.
- The lifecycle as a **state machine** enforced with a lookup table.
- The UI hides actions, but the backend is the real enforcement.
- Two fetch helpers, because FormData must not get `Content-Type: application/json`.
- Haversine distance sort on the client (the same formula would move into SQL at scale).
- Cloudinary is required, not optional: free cloud servers lose local files on redeploy.
- Why MySQL, why REST, why a separate frontend and backend, why Vite and not CRA.

---

## 11. Honest weaknesses / what's next

- No automated tests (plan: Jest + Supertest for the API, plus CI with GitHub Actions).
- No input validation layer for `POST /api/issues` (allowed types, lat/lng ranges).
- All routes are in one `index.js` (plan: split into routes/controllers).
- The JWT is in localStorage (could move to an httpOnly cookie).
- Issue creation doesn't write a REPORTED row to `issue_updates`; the UI builds that entry from `created_at`.
- No admin UI for changing user roles (done with SQL for now).
- `dotenv` is loaded inside `config/db.js` rather than at the top of `index.js`.
- The live DB has old junk test accounts (e.g. `hacker@gmail.com`), visible on the demo admin's Users page.
- Ideas for later: duplicate detection ("similar issues nearby"), admin analytics, 100+ seeded demo issues.

---

## 12. How Aditya works (for the assistant)

- **Honesty note:** he wrote and can explain the **backend** line by line. The **React frontend was built mostly with AI help**. He reviewed it and is learning its concepts, so interview answers should reflect that honestly.
- Strong: JavaScript basics, async/await, Express, REST, JWT, bcrypt, SQL, transactions, RBAC.
- Weaker: array methods, destructuring, React internals.
- Preferred style:
  - short, step by step, friendly "bro" tone
  - explain the *why*
  - say exactly which file and where
  - flag weak choices honestly
- Windows + PowerShell 5.1 (`&&` doesn't work, so give one command per line).
- He commits and pushes himself, with no AI co-author lines in commits.
- **Current goal:** interview preparation. The plan has 12 steps:
  1. pitch
  2. live demo
  3. architecture
  4. database
  5. backend line by line
  6. security
  7. hard parts (transactions, state machine, route and middleware order)
  8. frontend concepts
  9. deployment
  10. bug stories
  11. weaknesses
  12. mock interview

  Steps 1–3 are done; step 4 (database) is next.
