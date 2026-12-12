# Local acceptance

Verified on Apple Silicon macOS with Node 26.10.0, npm 11.19.1 and installed Chrome, 2026-12-12.

| Check | Result |
| --- | --- |
| Clean lockfile install | `npm ci` passed |
| Type and unused identifier checks | `npm run typecheck` and `npm run lint` passed |
| Registry and unit tests | 33 public entities, 24 typed relations, 2 unit tests passed |
| Browser tests | 5 passed on Vite development, 5 on root production, 5 on the `/cellfate-nexus/` production build |
| Responsive rendering | Browser captures at 1920×1080, 1440×900, 1280×720 and 390×844. No horizontal overflow in the tested home viewports. A light English view and all six catalogs were also captured |
| Fallback | The spatial detail reported HTTP 502, linked to the existing platform homepage and opened the local conceptual fallback |
| Build and public file audit | Vite build passed. Allowlisted 14 files, no matching credential or private-path patterns. npm audit reported 0 production vulnerabilities at check time |
| Initial JS | 128.62 kB gzip for the production root entry. Scene chunks load on demand |
| Local load | Five fresh Chrome contexts on the production subpath, 1440×900, loopback, reduced motion. Navigation load-end 39–51 ms, median 41 ms. Public mobile LCP remains unmeasured |
| PPTX | One editable 16:9 draft. Package integrity, geometry and Artifact Tool import passed. Rendered slide visually inspected |
| Taskboard | Live readiness 200 and task submission route located. Local task plan retained. No tasks submitted for this implementation |
| Public release | Pending confirmed repository and explicit release approval |

See `docs/screenshots/` for actual browser captures and `docs/deliverables/` for the slide and rendered preview. The source audit and gaps document the first-party evidence still needed for scientific scene verification.
