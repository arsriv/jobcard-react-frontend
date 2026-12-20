# DeskRelay

**Every request. Seamlessly resolved.**

DeskRelay brings requesters, IT officers and administrators into one service desk. Developed and designed by **Arman Srivastava** · [GitHub](https://github.com/arsriv) · [Spring API](https://github.com/arsriv/jobcard-spring-backend)

![DeskRelay landing page](docs/home-light1440.png)

## Explore the product

| Workspace | What you can do |
| --- | --- |
| User | Submit IT requests, track status, search history, view remarks and print A4 cards |
| Officer | Review assigned work, update status and add resolution or rejection notes |
| Admin | View service totals, assign work, set priorities, manage directories and create staff accounts |

![Demo dashboard in dark mode](docs/demo-dark1440.png)

[Mobile home](docs/home-light390.png) · [Mobile dashboard](docs/demo-dark390.png) · [Sign-in](docs/login-dark1440.png) · [Admin dashboard](docs/admin-light1440.png)

All screenshots use synthetic accounts. Request lists update after changes and on manual refresh. Status history here means a list of submitted requests and their current outcomes. The database does not store a full event timeline.

## Architecture

React 18, React Router, Vite and Axios use the existing Spring Boot REST API. Spring Security handles role permissions, BCrypt credentials and JWTs. MongoDB stores production records. Password recovery uses Brevo over HTTPS. The public page requires no backend request. Authentication, workspace and request screens load on demand.

- `src/config/brand.js` contains the identity, URLs, role routes and public demo settings. An empty social URL hides its link. Provide a mailto link for a public professional email. Colors, typography and reusable spacing live in `src/index.css`.
- `src/components` contains shared fields, dialogs, badges, the role-aware workspace and the printable card. `src/hooks/useRecords.js` cancels obsolete requests. `src/services/api.js` handles authenticated requests and shared token refresh.
- `/` is the public site. Sign-in sends Users to `/dashboard`, Officers to `/officer` and Admins to `/admin`. Existing registration, login, password recovery and new request paths remain available.
- The theme follows the system unless a visitor chooses light or dark. The choice persists in local storage. Existing authentication uses local storage as well. Logout clears the local session. Already issued normal JWTs retain their existing lifetime.
- Technology marks are from Simple Icons 13.21.0. Lucide supplies interface icons. Inter is served locally via Fontsource. Product marks are in `public/icon*.svg` and `public/logo-*.svg`.

## Local development

Use Node.js 20.17 or compatible newer LTS, npm, JDK 17, Maven and MongoDB. Follow the [backend setup](../jobcard-spring-backend/README.md) in a sibling checkout or open the [API repository](https://github.com/arsriv/jobcard-spring-backend). Start the API on port 8080, then run these commands from this repository.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The development proxy forwards /api to localhost:8080. Leave VITE_API_URL unset for this setup. Only public build settings belong in Vite. Database URLs, JWT signing keys, email provider keys and staff signup keys must remain server-side.

## Demo

Choose **Try Live Demo** on the home or login screen, or copy the dedicated User credentials from the Live Demo section. No database provisioning is required. Use the matching updated backend. The existing User login path creates a separate workspace and issues a demo-only JWT. The API selects the workspace from the signed visitor identity. A visitor gets five sample jobs and can add ten. The workspace expires after 15 minutes or when explicitly ended. No personal information should be entered.

The backend can turn off new demo logins with DEMO_ENABLED=false. It never falls back to a real account. Sign out first to start a new demo. The demo address cannot use email recovery. Regular password reset requires a configured Brevo sender. Admins can create staff through Create account. Invited staff can enter a role-specific key supplied privately by the site owner.

## Build and verification

```sh
npm run lint
npm test
npm run build
npm run preview
```

The production output is `dist/`. Vite preview serves static assets locally. To try API calls in preview set VITE_API_URL before building and allow the exact preview origin in the backend. The automated workflow suite instead uses an isolated local proxy.

See [QA instructions](qa/README.md) and [verification results, file inventory and release notes](docs/verification.md).

## Release checklist

1. Back up deploy settings. Deploy the matched API release to Render using its existing Dockerfile, MongoDB database, environment and /health check. Keep each approved frontend origin in the comma-separated FRONTEND_URL list. No schema migration is needed.
2. For Vercel use Vite, `npm ci`, `npm run build` and output directory `dist`. Set VITE_API_URL to the complete backend API URL ending in /api, without a trailing slash. The previously verified API is https://jobcard-spring-backend-new.onrender.com/api. The supplied vercel.json rewrites client routes to index.html. Vite also generates an index.html for each route so that direct links work on Render static hosting.
3. The current canonical origin is https://jobcard-frontend.onrender.com. When changing hosts, update the domain in src/config/brand.js, index.html, public/sitemap.xml and public/robots.txt. Rebuild and verify the canonical and social URLs on the new host.
4. Check fresh direct navigation to /login, /dashboard, /admin and /officer. Verify token refresh, demo isolation and a real email recovery with a controlled account. Keep API responses out of shared caches. Run Lighthouse on the deployed URL and compare to the local measurements.
5. Keep the last compatible frontend and backend builds for rollback. Publishing requires the owner's explicit approval.
