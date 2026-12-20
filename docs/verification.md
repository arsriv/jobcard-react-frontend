# DeskRelay modernization and verification

Local release candidate · 20 December 2026 · No deployment performed

## What changed

The root route is now a backend-independent product page. The three protected workspaces share a responsive navigation shell, account menu, theme controls, loading, error and empty states. The original form fields and API paths remain. Overview metrics use authorized data. Search, priority and status filters, client pagination, request details, A4 printing, assignments, directory editing and explicit resolution or rejection notes complete the service workflow. The role-specific login options, staff signup keys and email recovery path are retained.

The design uses a D and arrow mark with a blue and cyan palette, theme variables, Inter, and a reduced-motion mode. The public dashboard illustration uses HTML and CSS populated with the same fictional examples as the demo. No private dashboard data is fetched on the landing route. The footer has a GitHub link from the project owner. LinkedIn, portfolio and professional email remain empty in the brand configuration.

## Measurements

Lighthouse 12.2.1 in headless Chrome against local Vite production previews. Each row represents a single simulated navigation. The former root redirected to login, so there is no old landing page score. The old login bundle was measured before implementation at frontend commit 6f8de74. The final frontend uses Vite 6.

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | desktop | 100 | 100 | 100 | 100 | 0.49 s | 0 | 0 ms |
| Landing | mobile | 99 | 100 | 100 | 100 | 2.04 s | 0 | 1 ms |
| Login after | desktop | 100 | 100 | 100 | 100 | 0.54 s | 0 | 0 ms |
| Login after | mobile | 98 | 100 | 100 | 100 | 2.30 s | 0 | 0 ms |
| Login before | desktop | 100 | 78 | 96 | 82 | 0.33 s | 0 | 0 ms |
| Login before | mobile | 100 | 78 | 96 | 82 | 1.36 s | 0 | 0 ms |

The simulated login load has more visual content and a higher LCP than the original form. The landing page does not call the server until a visitor starts a demo or signs in. These numbers exclude hosted network conditions and Render cold starts. No field INP or production Core Web Vitals are available. TBT is a lab observation and cannot substitute for INP.

| Asset scope | Original bytes | Current bytes | Original gzip | Current gzip |
| --- | ---: | ---: | ---: | ---: |
| Entry JS | 231,446 | 217,842 | 74,140 | 70,694 |
| Entry CSS | 3,166 | 17,152 | 1,101 | 5,280 |
| Entry JS and CSS | 234,612 | 234,994 | 75,241 | 75,974 |
| All emitted JS and CSS | 234,612 | 335,966 | 75,241 | 114,104 |

Entry JS dropped by 3,446 compressed bytes. Additional CSS brings the initial JS and CSS combined to 733 compressed bytes above the original. The full application is larger. Authentication, API, job form and workspace code is loaded on demand. A self-hosted variable font adds 48.37 KB. HTML, icons, preview images and fonts are excluded from the JS/CSS totals. Each file was compressed separately using Node gzip. Documentation screenshots are outside the build.

## Executed checks

- Frontend production build, ESLint with zero warnings and five Node tests passed. Coverage includes concurrent refresh, no retries on public credential failures, signup field mapping, demo URLs and search/filter combinations.
- Maven package succeeded with seven tests, zero skips, using JDK 22 targeting Java 17 and local MongoDB. This includes the HTTP recovery sequence with a test mail transport, a real persisted password change, used-token replay rejection, old password rejection and successful new login. It also exercises ownership safeguards, demo bounds and separate token types.
- Chrome tested registration and fresh login for all three roles, keyed first admin creation, staff creation by Admin with session retention, user submission, directory editing, priority and officer assignment, processing, rejection reason, subsequent completion notes and their visibility to the requester. The test also covered deletion cancellation and confirmation, logout, protected route navigation, refresh with an invalid access token, retry after a network failure, mobile navigation, theme persistence, demo submission and pagination.
- Demo access to each of the three regular role API groups returned 403. The expired demo workspace was rejected after logout. A sample card generated a single A4 page, approximately 595 by 842 PDF points. Text extraction confirmed the card fields and no dashboard navigation. A physical printer was not tested.
- Automated axe-core checks with WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags found no violations in the checked states of home, login, registration, recovery start, 404, demo, request details, new request, Admin and Officer screens in both themes. The browser width sweep included 320, 390, 768/820, 1024/1081 and 1440 CSS pixels and found no page-level horizontal overflow on the sampled screens. These tests do not certify WCAG compliance. Screen reader testing, actual mobile devices and other browser engines remain outstanding.
- npm audit reported zero findings after the dependency updates. The check covers the main frontend lockfile. It is not a security certification or a Maven dependency scan.

## Engineering decisions and limits

- React and Spring Boot remain in place, with no change to the MongoDB document schema. Directory workloads use grouped MongoDB queries instead of several queries for every person. Data is fetched by active view and obsolete list requests are cancelled. Full-list endpoints still need server pagination at larger volumes.
- Demo authentication shares the User login route. The server grants only demo permission, issues no refresh token and keeps requests out of MongoDB. Synthetic data expires after 15 minutes. DEMO_ENABLED is the only new optional backend setting, default true. No new frontend secret is required. See the API README for quotas and scaling limitations.
- Token refresh is shared between simultaneous requests. A permission failure returns 403 without expiring a valid login. New profiles omit duplicated tokens. The existing localStorage token model and stateless JWT lifetime remain. Protect the site from untrusted scripts and plan shared revocation for higher-risk environments.
- The server uses the current officer record for assignment checks and blocks reuse of employee IDs linked to historic jobs. Name-based assignment remains in the database. Existing data quality and production ownership were not audited.
- Added Lucide React for tree-shaken SVGs, Fontsource Inter for the local typeface and ESLint with React and hook checks for development. Updated Axios and related dependencies in the lockfile, React Router to 7.18.8 and Vite to 6.4.6 after audit findings. No direct dependencies removed. Java dependencies unchanged. QA-only tools are installed separately per qa/README.md.
- No external mail was sent during this work. A live inbox test, production origin and CORS checks, hosted deep-link verification, a Maven security review, concurrent load testing and field performance monitoring remain release tasks. Use the README checklists for local commands, settings and deployment.

## File inventory

Paths are relative to their own repositories. M indicates modified, D indicates superseded files and + indicates new files. Generated build directories and installed packages are excluded.

### jobcard-react-frontend

```text
 M vite.config.js
 M index.html
 M package-lock.json
 M package.json
 M src/App.jsx
 D src/components/Navbar.jsx
 M src/context/AuthContext.jsx
 M src/index.css
 D src/pages/AdminDashboard.jsx
 D src/pages/ForgotPassword.jsx
 M src/pages/JobForm.jsx
 D src/pages/Login.jsx
 D src/pages/OfficerDashboard.jsx
 D src/pages/ResetPassword.jsx
 D src/pages/Signup.jsx
 D src/pages/UserDashboard.jsx
 M src/services/api.js
 + README.md
 + docs/admin-dark1440.png
 + docs/admin-dark390.png
 + docs/admin-light1440.png
 + docs/admin-light390.png
 + docs/demo-dark1440.png
 + docs/demo-dark390.png
 + docs/demo-light1440.png
 + docs/demo-light390.png
 + docs/home-dark1440.png
 + docs/home-dark390.png
 + docs/home-light1440.png
 + docs/home-light390.png
 + docs/lighthouse.json
 + docs/login-dark1440.png
 + docs/login-dark390.png
 + docs/login-light1440.png
 + docs/login-light390.png
 + docs/verification.md
 + eslint.config.js
 + public/app-192.png
 + public/app-512.png
 + public/apple-touch-icon.png
 + public/icon-dark.svg
 + public/icon.svg
 + public/inter-license.txt
 + public/logo-dark.svg
 + public/logo-light.svg
 + public/lucide-license.txt
 + public/robots.txt
 + public/site.webmanifest
 + public/sitemap.xml
 + public/social-preview.png
 + public/tech/docker.svg
 + public/tech/github.svg
 + public/tech/mongodb.svg
 + public/tech/react.svg
 + public/tech/springboot.svg
 + public/tech/springsecurity.svg
 + qa/README.md
 + qa/audit.mjs
 + qa/stack.ps1
 + qa/visual.mjs
 + qa/workflow.mjs
 + src/components/RecordModal.jsx
 + src/components/RequestTable.jsx
 + src/components/Shell.jsx
 + src/components/UI.jsx
 + src/components/workspace.css
 + src/config/brand.js
 + src/hooks/useRecords.js
 + src/pages/Auth.css
 + src/pages/Auth.jsx
 + src/pages/Dashboard.jsx
 + src/pages/Landing.css
 + src/pages/Landing.jsx
 + src/utils/filter.js
 + src/utils/format.js
 + test/workspace.test.js
 + vercel.json
```

### jobcard-spring-backend

```text
 M .env.example
 M src/main/java/com/jobcard/management/JobCardManagementApplication.java
 M src/main/java/com/jobcard/management/config/SecurityConfig.java
 M src/main/java/com/jobcard/management/controller/AuthController.java
 M src/main/java/com/jobcard/management/controller/OfficerController.java
 M src/main/java/com/jobcard/management/repository/AdminRepository.java
 M src/main/java/com/jobcard/management/repository/OfficerRepository.java
 M src/main/java/com/jobcard/management/repository/ServiceRequestRepository.java
 M src/main/java/com/jobcard/management/security/JwtTokenProvider.java
 M src/main/java/com/jobcard/management/security/UserPrincipal.java
 M src/main/java/com/jobcard/management/service/AdminAuthService.java
 M src/main/java/com/jobcard/management/service/AuthService.java
 M src/main/java/com/jobcard/management/service/JobRequestService.java
 M src/main/java/com/jobcard/management/service/OfficerAuthService.java
 M src/main/java/com/jobcard/management/service/OfficerService.java
 M src/main/java/com/jobcard/management/service/PasswordResetService.java
 M src/main/java/com/jobcard/management/service/UserService.java
 M src/test/java/com/jobcard/management/LoginRegressionTest.java
 M src/test/java/com/jobcard/management/StaffSignupTest.java
 + README.md
 + src/main/java/com/jobcard/management/controller/DemoController.java
 + src/main/java/com/jobcard/management/service/DemoService.java
 + src/test/java/com/jobcard/management/DemoServiceTest.java
 + src/test/java/com/jobcard/management/RecoveryApiTest.java
```
