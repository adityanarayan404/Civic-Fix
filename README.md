# CivicFix

**A full-stack civic engagement platform that streamlines how communities report, track and resolve public infrastructure issues.**

CivicFix enables citizens to report infrastructure concerns such as road damage, open manholes, faulty street lighting, blocked drains, waste management problems and water supply leakages, supported by photographic evidence and precise geolocation. Municipal authorities manage these reports through a role-based workflow of verification, assignment and resolution, while a complete audit trail gives citizens full visibility into the progress of every report, from submission to resolution.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat&logo=cloudinary&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)
![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=flat&logo=openstreetmap&logoColor=white)

**🌐 Live demo: [civic-fix-app.vercel.app](https://civic-fix-app.vercel.app)**, with one-click demo logins for the citizen, employee and admin roles.

---

## 🚧 The Problem

Reporting a civic problem is often slow and opaque. Complaints get lost between departments, and citizens have no way to know whether anyone is actually working on them. Municipal staff, on the other hand, receive vague reports without a clear location or evidence.

## 💡 The Solution

CivicFix is built around three ideas:

1. **Structured reporting.** Every issue has a category, a description, precise coordinates, a readable address and a photo, so staff know exactly what the problem is and where it is.
2. **Role-based workflow.** Citizens report, administrators verify and assign, and employees resolve. Each role can only perform the actions it is responsible for, and every issue moves through a fixed lifecycle.
3. **Full transparency.** Every status change and assignment is stored in an audit trail recording who made it, when, and why, and citizens can view that timeline at any time.

> **Project status:** The backend (REST API, authentication, database and image storage) and the React frontend are feature-complete for all three roles. Citizens report issues by GPS, typed address or a tap on the map; administrators verify, prioritize and assign them from a dashboard; employees resolve them with proof-of-work photos; and every issue can be followed on a city-wide map and a full timeline. The interface is mobile-friendly, with light and dark themes. The app is deployed on Vercel (frontend), Render (API) and TiDB Cloud (MySQL-compatible database).

---

## ✨ Features

**For citizens**
- Register and log in securely
- Report an issue from 20 categories across roads, water and drainage, sanitation, electrical and traffic, and parks, or describe a new kind of problem in their own words
- Set the location in three ways: current GPS position, a typed address, or a tap on the map, with a landmark field for the exact spot, so issues can be reported later from home
- Attach a photo as evidence
- View a personal list of every issue they have reported, and a profile with their reporting statistics
- Track the current status and complete history of any issue

**For everyone**
- Browse all community reports, with search, status and category filters, and sorting by distance from their own location
- Explore every issue on a city-wide map, colour-coded by status

**For municipal employees**
- View the list of issues currently assigned to them
- Move their assigned issues forward from assigned to in progress to resolved, with comments explaining the progress
- Upload "after" photos of completed work, kept alongside the citizen's original photo

**For administrators**
- Monitor every issue from a dashboard with live counts per status, filters, search and a "next step" indicator for issues awaiting action
- Verify incoming reports before any work is assigned
- Set the priority of each issue, from low to critical
- Assign verified issues to employees, and reassign them when needed
- View and filter the list of registered users by role

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | JSON Web Tokens, bcrypt |
| Image storage | Cloudinary, Multer |
| Frontend | React, Vite, React Router, Context API |
| Styling | Tailwind CSS, responsive layout, light and dark themes |
| Maps | Leaflet with OpenStreetMap tiles |
| Geocoding | OpenStreetMap Nominatim (address search and reverse lookup) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    Client["Client<br/>(React + Vite)"] -->|HTTP + JWT| API["Express API"]
    API --> Auth["Auth Middleware<br/>identity, role and ownership checks"]
    Auth --> Routes["Route Handlers<br/>lifecycle rules"]
    Routes -->|Parameterized SQL| DB[("MySQL")]
    Routes -->|Image upload| CDN["Cloudinary"]
    Client -->|Map tiles + geocoding| OSM["OpenStreetMap"]
```

Every protected request first passes through authentication, authorization and ownership checks, followed by validation of the requested action. All of these checks run before any side effect, so a rejected request never uploads a file or touches the database.

---

## 🔄 Issue Lifecycle

```mermaid
stateDiagram-v2
    direction LR
    [*] --> REPORTED: Citizen reports
    REPORTED --> VERIFIED: Admin verifies
    VERIFIED --> ASSIGNED: Admin assigns
    ASSIGNED --> IN_PROGRESS: Employee starts
    IN_PROGRESS --> RESOLVED: Employee resolves
    IN_PROGRESS --> ASSIGNED: Admin reassigns
    RESOLVED --> [*]
```

The lifecycle is enforced by the server, not just displayed by the interface:

- **No skipped or repeated steps.** Each status has exactly one allowed next step, so an issue cannot jump straight from reported to resolved or move backwards.
- **Verification before assignment.** Only administrators can verify a report, and unverified reports cannot be assigned.
- **Only the assigned employee moves an issue forward.** Being an employee is not enough; the issue must be assigned to them.
- **No duplicate or invalid assignments.** Issues can only be assigned to employees, never twice to the same person, and never after they are resolved.

Each transition is logged along with the person who made it and an optional comment, giving every issue a complete, verifiable history.

---

## 🗄️ Database Design

```mermaid
erDiagram
    USERS ||--o{ ISSUES : reports
    USERS ||--o{ ISSUES : "is currently assigned"
    USERS ||--o{ ISSUE_UPDATES : makes
    USERS ||--o{ ASSIGNMENTS : "was assigned"
    ISSUES ||--o{ ISSUE_UPDATES : has
    ISSUES ||--o{ ASSIGNMENTS : has

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password
        varchar role
    }
    ISSUES {
        int id PK
        int user_id FK
        varchar type
        text description
        decimal latitude
        decimal longitude
        varchar address
        text image_url
        text resolved_image_url
        varchar priority
        varchar status
        int assigned_to FK
        timestamp created_at
    }
    ISSUE_UPDATES {
        int id PK
        int issue_id FK
        int updated_by FK
        varchar status
        text comment
        timestamp created_at
    }
    ASSIGNMENTS {
        int id PK
        int issue_id FK
        int employee_id FK
        timestamp assigned_at
    }
```

**Key design decisions**

- **Current state and history are stored separately.** An issue's current status and current assignee are kept on the issue itself for fast reads, while their full histories live in dedicated tables. Each pair is updated inside a single database transaction, so they can never disagree.
- **Evidence is never overwritten.** The citizen's original photo and the staff member's "after" photo are stored separately, so a completion photo can never replace the original evidence.
- **Flexible status values.** Statuses, priorities, roles and issue categories are stored as text with validation in the application rather than as database enums, so new values can be added without altering live tables. Growing from 4 to 20 issue categories required no database change.
- **Coordinates and address together.** Coordinates place the issue on the map, while the readable address and landmark tell field staff exactly where to go.
- **Precise coordinates.** Locations are stored as fixed-point decimals, avoiding floating-point rounding errors.

---

## 🔐 Security

Security was treated as a core requirement rather than an afterthought.

- **Password protection.** Passwords are hashed with bcrypt and are never stored or returned in plain text.
- **Token-based authentication.** Users receive a signed JWT on login that carries their identity and role and expires after 24 hours.
- **Role-based access control.** Every sensitive action is restricted to the roles that need it.
- **Ownership checks.** Users can only act on resources that belong to them, even when they are logged in: citizens on their own reports, and employees on the issues assigned to them.
- **No trust in client input for identity.** User IDs are always read from the verified token, never from the request body, which prevents impersonation.
- **Privilege escalation prevention.** New accounts are always created as citizens; elevated roles can only be granted by an administrator.
- **Server-side workflow rules.** Invalid status changes and assignments are rejected by the API, so the lifecycle cannot be bypassed by calling it directly.
- **SQL injection prevention.** All database queries are parameterized.
- **No user enumeration.** Login gives the same response for an unknown email and a wrong password.
- **Restricted cross-origin access.** The API only accepts browser requests from the CivicFix frontend.
- **Credentials stay in-house.** Calls to third-party services such as the geocoder never carry the user's login token.
- **Correct HTTP semantics.** The API distinguishes between unauthenticated requests (401), unauthorized requests (403), invalid requests (400), missing resources (404) and conflicts with the current state (409).

---

## ⚡ Performance

The live API was load-tested with [loader.io](https://loader.io) on free-tier hosting (Render + TiDB Cloud, Singapore). Each test ran for one minute against the public issues list, the most frequently requested endpoint.

| Load | Requests | Successful | Errors | Avg response | Peak concurrent |
|---|---|---|---|---|---|
| ~4 req/s | 250 | 250 | 0 | 276 ms | ~8 |
| ~17 req/s | 1,000 | 984 | 0 | 278 ms | ~31 |
| 50 req/s | 3,000 | 2,999 | 0 | 280 ms | ~100 |
| 100 req/s | 6,000 | 5,986 | 0 | 261 ms | ~145 |
| **150 req/s** | **9,000** | **8,970** | **0** | **294 ms** | **~240** |

- **0% error rate across 18,000+ requests.** There were no timeouts, server errors or dropped connections. The few requests not counted were still in flight when each one-minute window closed.
- **Stable under load.** Traffic grew 36×, while the average response time rose by only 18 ms.
- **Most of the latency is distance.** The fastest response stayed around 235 ms in every test, which is mostly the network round trip from the test servers to Singapore.
- **First sign of pressure at 150 req/s.** Response times briefly rose while new database connections were opening, then settled back to 250–300 ms. Caching the public issues list and enlarging the connection pool are the next steps for higher traffic.

---

## 🗺️ Roadmap

- [x] REST API for issues, status updates, history and assignments
- [x] JWT authentication and role-based access control
- [x] Ownership checks and privilege escalation protection
- [x] Transactional audit trail for status changes and assignments
- [x] Server-enforced issue lifecycle
- [x] Personal issue lists for citizens and task lists for employees
- [x] Cloud image uploads with separate before and after photos
- [x] Frontend foundation: React, Vite, Tailwind CSS and routing
- [x] Authentication screens with role selection and role-based navigation
- [x] Citizen reporting and tracking screens, with filters and distance-based sorting
- [x] Employee task list and resolution workflow with proof-of-work photos
- [x] Light and dark themes
- [x] Municipal admin dashboard (verify, assign, prioritize) and user list
- [x] City-wide issue map and tap-to-pick report locations
- [x] Address search and reverse geocoding, for reporting away from the spot
- [x] 20 issue categories plus custom "other" reports
- [x] Mobile navigation, search, notifications and user profiles
- [x] Deployment (Vercel, Render, TiDB Cloud) with uptime monitoring
- [x] Load testing of the live API (150 requests per second, 0% errors)
- [ ] Admin tools for managing user roles
- [ ] Automated tests and input validation layer

---

## 👤 Author

**Aditya Narayan**
B.Tech Computer Science and Engineering

GitHub: [@adityanarayan404](https://github.com/adityanarayan404)
