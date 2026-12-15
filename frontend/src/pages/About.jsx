import { Link } from 'react-router';
import { GITHUB_URL } from '../links';

const roles = [
  { title: 'Citizen', text: 'Reports an issue with a photo, GPS, a typed address or a tap on the map, then follows every step.' },
  { title: 'Admin', text: 'Verifies reports, sets priority and assigns them to the right employee from a live dashboard.' },
  { title: 'Employee', text: 'Starts work, resolves the issue and uploads an "after" photo as proof.' }
];

const lifecycle = ['Reported', 'Verified', 'Assigned', 'In progress', 'Resolved'];

const stack = [
  { layer: 'Frontend', tech: 'React 19, Vite, React Router, Tailwind CSS' },
  { layer: 'Backend', tech: 'Node.js, Express 5, REST API' },
  { layer: 'Database', tech: 'MySQL with transactions and an audit trail' },
  { layer: 'Auth', tech: 'JWT, bcrypt, role-based access control' },
  { layer: 'Media', tech: 'Cloudinary image storage' },
  { layer: 'Maps', tech: 'Leaflet, OpenStreetMap, Nominatim geocoding' }
];

const highlights = [
  'The issue lifecycle is a state machine enforced by the server, not just hidden in the UI.',
  'Status changes, assignments and their history are written together in one database transaction.',
  'Identity always comes from the verified token; the API never trusts IDs sent by the client.',
  'Ownership checks on top of role checks: employees can only update issues assigned to them.',
  "The citizen's photo and the staff's proof photo are stored separately, so evidence is never overwritten."
];

const cardClass = 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6';
const labelClass = 'text-[11px] uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400 mb-4';

function About() {
  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 pt-28 pb-16 px-6">
      <div className="max-w-4xl mx-auto fade-up">
        <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400 mb-4">
          About the project
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium mb-5 leading-tight">
          Civic complaints, tracked from <span className="italic">report to repair.</span>
        </h1>
        <p className="text-stone-600 dark:text-stone-300 leading-relaxed max-w-2xl mb-8">
          Complaints about potholes, broken street lights or uncollected garbage often get lost between
          departments, and citizens never learn what happened. CivicFix gives every report a precise location,
          photo evidence, a clear owner and a public timeline, so everyone can see who did what, and when.
        </p>

        <div className="flex flex-wrap gap-3 mb-12">
          <Link
            to="/login"
            className="bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-medium rounded-md px-5 py-2.5 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors"
          >
            Try the live demo
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="border border-stone-300 dark:border-stone-700 text-sm font-medium rounded-md px-5 py-2.5 text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white transition-colors"
          >
            View source on GitHub ↗
          </a>
        </div>

        {/* three roles */}
        <p className={labelClass}>Three roles, one workflow</p>
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {roles.map((role) => (
            <div key={role.title} className={cardClass}>
              <h3 className="font-serif text-2xl mb-2">{role.title}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{role.text}</p>
            </div>
          ))}
        </div>

        {/* lifecycle */}
        <div className={`${cardClass} mb-10`}>
          <p className={labelClass}>Issue lifecycle</p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {lifecycle.map((step, index) => (
              <span key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-stone-300 dark:border-stone-700 px-3 py-1">{step}</span>
                {index < lifecycle.length - 1 && <span className="text-stone-400">→</span>}
              </span>
            ))}
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-4">
            Every step is checked by the server and recorded with who made it, when, and an optional comment.
          </p>
        </div>

        {/* stack + engineering highlights side by side */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className={cardClass}>
            <p className={labelClass}>Tech stack</p>
            <dl className="space-y-3">
              {stack.map((row) => (
                <div key={row.layer} className="grid grid-cols-[90px_1fr] gap-3 text-sm">
                  <dt className="text-stone-500 dark:text-stone-400">{row.layer}</dt>
                  <dd className="text-stone-900 dark:text-stone-100">{row.tech}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={cardClass}>
            <p className={labelClass}>Engineering highlights</p>
            <ul className="space-y-3">
              {highlights.map((point) => (
                <li key={point} className="flex gap-3 text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-amber-500" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-sm text-stone-500 dark:text-stone-400">
          Designed and built by <span className="text-stone-900 dark:text-white font-medium">Aditya Narayan</span>,
          B.Tech Computer Science and Engineering.
        </p>
      </div>
    </div>
  );
}

export default About;
