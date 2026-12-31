# Kuinu demo — application operations

The demo entry point is public/config/start.html, with public as the document root. From the verified repository root, a frontend-only smoke server can be started with python3 -m http.server 8765 --bind 127.0.0.1 --directory public; prefer port 8765 and open http://127.0.0.1:8765/config/start.html after verifying the listener's identity and served source. If occupied by an unrelated service, select and record a justified alternate loopback port without disrupting it. This is a temporary static test environment, not a PHP backend. EntryOrchestrator catches demo API request failures; a caught warning does not alone fail frontend startup. Full API verification requires a PHP-capable server and the applicable backend configuration and dependencies. Startup acceptance: landing page, navigation and settings render, and no blocking runtime exceptions occur on a fresh load. Navigation destinations and backend behavior require separate acceptance checks. Manage server readiness and cleanup explicitly.

## Repeatable frontend smoke check

1. Establish the actual repository root and revision. Run `node tools/kpa/analyze.mjs --doctor` from that root when available.
2. Reuse an appropriate running server only after verifying the service, document root and profile; otherwise start the temporary static server above in a managed background process. Check HTTP readiness with a bounded request (for example `curl --max-time 5 -f http://127.0.0.1:8765/config/start.html`, substituting the verified port if different). Do not wait for the server to exit.
3. Open the entry point in a fresh browser context or reload with caching disabled. Capture new console errors and verify the visible startup criteria.
4. After each correction, verify the changed source is served and repeat the same flow. Distinguish caught API warnings from blocking errors.
5. Run targeted tests appropriate to changed components; for example `node --test tests/Workspace.test.mjs` for Workspace changes. Run `npm --prefix tools/kpa test` and full baseline/candidate comparison as applicable under AGENTS.md.
6. Stop only the server started for this assignment, or explicitly hand it over to the maintainer. Report scope, revision, actual entry URL, profile, results and limitations; for a handoff include readiness and stop instructions.

## Embedded Demos & PoCs acceptance

1. Open Demos & PoCs and select Component Orchestration, Data & Binding, Nested Collections, Responsive Layouts, Settings & Localization, and Semantic Discovery. Each supported live implementation should appear within its section, below the perspective tabs, without a second page header.
2. Exercise each demo's controls. For Pizza Factory and Agent Demo, verify their interaction panels and inspectors remain usable. For Responsive Layouts, check that its own responsive examples still work.
3. Switch between Live Demo, Kuinu Protocol and Implementation, then return to Live Demo. Confirm the same demo state remains. Switch capabilities and confirm only the selected demo is visible.
4. Select Runtime Transparency and open Runtime Explorer; it should use the full explorer view. Navigate to another top-level page and back; no old demo should remain over the destination.
5. Repeat at desktop, laptop and mobile viewport widths. Check that the embedded content fits the page's available content column without unnecessary horizontal scrolling or clipped controls.
6. Confirm sections without an authentic live implementation retain their explanatory content rather than displaying a simulated demo.

## Backend boundary

The repository contains PHP endpoints under public/domains/demo and backend configuration examples under backend/config. Inspect the relevant endpoint and configuration before testing backend flows. Do not expose local credentials. The exact maintainer Apache/PHP/database configuration is environment-specific and is not established by this static smoke procedure.

Semantic entries: `node tools/kpa/analyze.mjs --describe demoOperations,developmentEnvironmentOperations`.
