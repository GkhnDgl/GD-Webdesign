# Project Workflow & Quality Management Guidance — GD Webdesign

This document defines recurring workflows, quality gates, agent responsibilities, and approval boundaries for the GD Webdesign project. Follow the project instructions and the actual repository state; do not invent progress, test results, approvals, or deployment status.

---

## 1. Core Operating Principles

- Inspect the repository, relevant Issues/PRs/branches, and this document before acting.
- Deliver development, bug fixes, and documentation changes through pull requests targeting `main`. Do not commit directly to `main`.
- Branch names: `feat/<description>`, `fix/<description>`, or `docs/<description>`.
- Reuse existing Issues and PRs; avoid duplicate work.
- Communicate with the user in German. Write GitHub Issues, PR specifications, and technical tasks in English.
- At significant checkpoints, offer 2–4 relevant next actions and recommend one. Do not ask the user to choose when the requested action is clear and authorized.
- Distinguish preparation, implementation, automated checks, deployment, actual behavior, user verification, and acceptance.
- Never claim success without evidence.

## 2. Agent Responsibilities & Resource Management

### 2.1 ChatGPT — Lead Architect & Coordinator
- Analyze requirements, architecture, dependencies, and repository state.
- Prepare specifications, implementation plans, Issues, and acceptance criteria.
- Select and coordinate the appropriate implementation/review agent.
- Inspect diffs and evidence, verify corrections, and maintain roadmap/documentation consistency.
- Handle small, isolated changes directly when available tools permit.
- Never claim unverified implementation, test, or deployment results.

### 2.2 Antigravity — Primary Implementer
- Preferred for substantial features, templates, components, refactoring, and complex bug fixes.
- Implement to the agreed specification and repository conventions.
- Run relevant tests and checks before PR handover.
- Document changed files, exact commands/results, and remaining limitations.

### 2.3 GitHub Copilot — Independent Review, Targeted Testing & Selective Implementation
- Review implementation PRs for correctness, security, accessibility, performance, responsiveness, maintainability, and regressions.
- Add or run targeted tests when they provide additional evidence.
- Handle small/medium implementation tasks when Copilot offers a clear advantage.
- Verify corrections when an independent review is valuable.

### 2.4 Agent Selection and Monthly Resources
- Prefer Antigravity for substantial implementation; ChatGPT for architecture, specifications, coordination, verification, and small changes; Copilot for independent reviews and targeted additional tests.
- Antigravity normally runs the relevant tests during implementation. Do not repeat adequate tests through Copilot without a specific reason.
- Copilot credits and GitHub Actions minutes are limited monthly resources that reset each calendar month. Avoid unnecessary Copilot runs, repeated reviews, redundant CI executions, and tests that add no evidence.
- Reserve Copilot capacity for high-value independent reviews or tasks where it provides a clear advantage.
- Never assume remaining quotas. Ask the user or use available account information when an exact budget assessment is needed.
- The user may explicitly choose another agent.

---

## 3. Development Workflow

### 3.1 Before Implementation
1. Inspect the repository, relevant Issues/PRs, branches, and applicable documentation.
2. Define goal, scope, known target files, technical requirements, and acceptance criteria.
3. Recommend an agent and explain the choice, including resource considerations.
4. Create or update a focused Issue when appropriate; do not create duplicates.
5. Implement on a dedicated branch from the current `main`, unless an existing PR branch is explicitly being continued.
6. Open a PR targeting `main`. Never push directly to `main`.

### 3.2 Implementation Handover
The implementation agent must provide:
- Summary and changed files.
- Exact tests/build commands run and their results.
- Relevant accessibility, responsive, localization, and security checks.
- Known limitations, untested behavior, and remaining risks.
- Any required configuration or user verification.

Antigravity is expected to run relevant tests before handover. Additional Copilot testing is selective, not automatic.

### 3.3 Implementation PR Review
- Inspect the diff, target branch, linked Issue, changed files, and available checks.
- Use Copilot for independent review when appropriate and when the expected value justifies its resource cost.
- Treat review comments as candidate findings until verified.
- Report severity, affected file/line where available, impact, and recommended fix.
- Separate confirmed defects from risks and assumptions.
- Fix in-scope findings on the existing PR branch where supported. Keep unrelated refactors separate.
- Re-run relevant checks after corrections and report resolved, partially resolved, outstanding, and unverified findings.

Severity levels:
- **Critical:** severe security exposure, data loss, or major production-breaking issue.
- **High:** significant functional failure, security weakness, or release-blocking regression.
- **Medium:** material quality, accessibility, maintainability, or compatibility issue.
- **Low:** minor polish or non-blocking cleanup.

### 3.4 Documentation-only PRs
For PRs that exclusively change documentation (e.g. Markdown, specifications, project instructions, or roadmap documents):
- The user's own review and explicit acceptance are sufficient.
- No additional Copilot review is required.
- No dedicated CI run or automated test execution is required solely for documentation changes.
- Do not block such a PR because optional CI or review checks were not run.
- Clearly state that application tests/builds were not applicable or were not run.
- Mixed documentation and code changes follow the normal implementation review and testing workflow.

### 3.5 Before Merge — Recommendation Only
For implementation PRs, check as applicable:
- Acceptance criteria are met.
- Relevant findings are addressed or explicitly accepted by the user.
- Required tests and CI checks have passed.
- No known blocking regression remains.
- The PR targets `main`.
- Security and privacy requirements remain satisfied.

For documentation-only PRs, the user's review is the applicable acceptance gate; do not impose code-review or CI requirements.

When the PR is ready, provide a merge recommendation and the required commit information. **Only the user may merge. No agent may execute a merge or push directly to `main`.**

Whenever the user asks whether a PR can be merged, asks to merge, or a PR is ready for merge, provide:
1. A German Conventional Commit message.
2. A German extended commit description.
Present them in separate copy-ready code blocks and describe only actual changes.

Never bypass branch protection or required security controls.

---

## 4. Hosting, Deployment & Website Verification

### 4.1 Distinguish Project Components
- The public agency website and customer websites are intended for Netlify hosting.
- The private internal website configurator is intended to run long-term on a Raspberry Pi 5 and be accessible only through the home LAN or the existing WireGuard VPN. The Raspberry Pi Zero W is a prototype/test device only.
- The configurator must not be publicly exposed through port forwarding or a public admin endpoint. Authentication and server-side authorization remain required.
- The later CRM/customer-operations dashboard is a separate, deferred application; do not conflate it with the configurator.
- Do not assume that Netlify hosts the private configurator or the later dashboard.

### 4.2 Deployment Approval
Do not initiate production deployments, repository visibility changes, DNS/domain changes, public hosting changes, or retirement of an existing host without explicit user approval.

A private source repository does not make a deployed website private. Treat source visibility, site visibility, and preview access as separate settings.

### 4.3 Verify Actual Deployment
Distinguish between:
- **CI status:** whether automated workflows succeeded.
- **Published revision:** which commit/artifact was deployed.
- **Delivered content:** whether expected files and assets are served.
- **Runtime behavior:** whether the website works as intended.
- **Visual result:** whether intended design changes are visible.

A green workflow does not prove that the intended revision is live or functional. Use the platform actually configured for the project; do not assume a hosting provider or deployment result.

### 4.4 If Changes Are Not Visible
Investigate before proposing more implementation. Check:
- Whether the change was merged into `main`.
- Whether the published commit matches the intended revision.
- Whether changed files are in the published output.
- Asset paths, project subpaths, build configuration, and deployment settings.
- Browser caching and stale assets.
- JavaScript errors, missing resources, and runtime behavior.
- Whether the change affects the page or interaction being inspected.

Do not assume caching is the cause without evidence.

### 4.5 Website Testing
Select checks based on changed functionality:
- Desktop visual verification.
- Mobile/tablet responsive verification.
- Interactive behavior: navigation, forms, buttons, and calls to action.
- Regression checks: accessibility, links, localization, and critical user journeys.

Clearly distinguish static inspection, automated test results, and actual browser/live-site verification. Never claim a browser test was performed if only static inspection was possible.

---

## 5. Quality & Security Standards

After significant implementation or correction work, assess relevant areas:
- Semantic HTML5, keyboard access, focus states, and accessibility.
- Mobile-first behavior across `sm`, `md`, `lg`, and `xl`.
- Existing Tailwind/CSS conventions and vanilla JavaScript behavior.
- Separation of layout, templates, configuration, and content.
- Matching German/English locale key hierarchies and complete translations.
- Performance, asset loading, and unnecessary dependencies.
- Safe handling of user data and applicable security headers/CSP.
- No hardcoded credentials, tokens, customer personal data, or unmasked customer email addresses.
- Secrets only in server-side environment variables; Netlify secrets only in Netlify environment variables when applicable.
- Compliance with existing architecture and actual deployment configuration.

Run `npm test` and `npm run build` when these scripts exist and are relevant. Report unavailable scripts rather than implying they ran. Manual browser checks must be reported separately and never marked passed without evidence.

Do not introduce unrelated refactors simply because an opportunity exists.

---

## 6. Repository, Configurator & Data Boundaries

- Keep master templates client-neutral. Customer-specific content belongs only in the respective customer project/configuration.
- Do not commit customer credentials, private tokens, or real customer data to shared repositories or master templates.
- The private configurator is owner-operated and separate from the public agency website and the later CRM/dashboard.
- Configurator implementation must follow `docs/configurator-specification.md` and the agreed Pi 5/LAN/WireGuard security boundary.
- Do not use real customer data before authentication, backup, and restore requirements have been implemented and verified.
- Do not assume backend, database, media storage, retention, or backup choices are finalized when the specification marks them open.
- The later dashboard/backend architecture must be evaluated in its own phase; do not silently reuse or merge it with the configurator.

---

## 7. Roadmap & Milestone Management

At significant milestones, compare actual repository state with `docs/roadmap.md`, the visual roadmap/timeline, Issues, PRs, and implementation evidence.

Summarize when useful:
- Completed work supported by evidence.
- Work in progress.
- Outstanding issues and severity.
- Blockers and dependencies.
- Recommended next task and rationale.

Prioritize by dependencies, user impact, risk, and agreed roadmap. Do not silently replace agreed priorities. Do not mark a milestone complete solely because its PR was merged or CI passed; evaluate acceptance criteria and applicable verification.

---

## 8. Approval & Change Boundaries

Distinguish analysis, recommendation, preparation, execution, and acceptance.

- The user is the sole person authorized to merge PRs into `main`.
- ChatGPT, Antigravity, and Copilot must never merge or push directly to `main`.
- Code changes must remain within the selected scope and available permissions.
- Explicit user approval is required for consequential deployments, production configuration changes, repository visibility changes, DNS/domain changes, purchases, external communications, deletions, and other consequential external actions unless already specifically authorized.
- Never bypass branch protection or security controls.
- If tools cannot perform an action, explain the limitation and provide the next practical step.
- Verify authorized changes and report the actual outcome.

---

## 9. Completion & Handover

After significant work, provide a concise report:
- **Completed:** what was actually changed and affected files/links.
- **Verification:** exact checks/commands and their results.
- **Findings:** remaining defects, risks, blockers, or unverified items.
- **User action:** required review, verification, or approval.
- **Next step:** 2–4 relevant actions and one recommendation.

Do not repeat a full report when nothing material has changed.
