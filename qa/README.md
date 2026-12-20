# Local verification on Windows

The optional browser tools run outside the frontend dependency graph. Use PowerShell 7, Chrome in Program Files, Node 20, JDK 17 or 22, Maven and mongod on PATH. Both repositories must be sibling folders named jobcard-react-frontend and jobcard-spring-backend. Run the commands from their parent. Use a local checkout with no production Vite environment override.

```powershell
$qa = Join-Path $env:TEMP 'deskrelay-qa'
npm.cmd install --prefix "$qa" lighthouse@12.2.1 playwright-core@1.51.1 axe-core@4.10.3
npm.cmd --prefix jobcard-react-frontend ci
npm.cmd --prefix jobcard-react-frontend run build
node jobcard-react-frontend/qa/visual.mjs
npm.cmd --prefix jobcard-react-frontend run build
pwsh -NoProfile -File jobcard-react-frontend/qa/stack.ps1
node jobcard-react-frontend/qa/audit.mjs
```

Set JAVA_HOME to your JDK folder before launching stack.ps1. Keep ports 37191, 18765, 4179, 4181 and 4183 free. The stack script runs the Java suite against an isolated database, starts Spring on loopback, launches the browser workflow, stops both local processes and removes the database. Temporary JWT and signup values are created in the child process. No external email is sent.

The visual script regenerates screenshots in docs and app icons plus the social preview in public. Rebuild to copy these public assets to dist. Workflow checks verify demo boundaries, dashboard reloads, role handoffs, directory edits, printing, logout and error recovery. Browser checks print axe findings and detected viewport overflow for review. Inspect the generated print.pdf, Lighthouse JSON files, maven.log and spring.log in the QA directory. The optional audit --before flag expects a separately preserved previous production build under dist/check-live. Ordinary Vite builds clear dist.

Read [the verification report](../docs/verification.md) for the measured baseline, scope and limitations.
