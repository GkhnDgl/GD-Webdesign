# Project Roadmap — GD Webdesign

**Planning baseline:** 2026-12-26  
**Planning horizon:** through 2027-06-30  
**Status convention:** Dates and effort ranges are estimates, not evidence of completion. Statuses below distinguish verified repository work from outstanding acceptance and future work.

## 1. Executive direction and release rule

The project priority has been changed by explicit user decision on 2026-12-26:

1. Define and build the private website configurator first.
2. Complete and validate Master Template A through that configurator. The timed benchmark is performed once through the finished configurator; do not run a redundant manual benchmark beforehand.
3. Build and integrate Master Templates B and C.
4. Test and obtain user acceptance for the configurator and all three templates as one system.
5. Only then prepare and launch the public GD Webdesign agency website in production.

**The public agency website must not go into production before the configurator and Templates A, B, and C have been completed, tested, and accepted by the user.** This is the release gate for the agency website.

Lead research and acquisition preparation may proceed in parallel as limited internal work. A full CRM, customer-management dashboard, and automation platform are not prerequisites for the public launch and are deferred until after it. The timing and channels for actual outbound contact remain a separate decision; preparation does not itself authorize sending messages.

The schedule below is a working plan, not a guaranteed delivery promise. Re-estimate after the configurator specification and after each major phase, using actual progress and remaining available hours.

## 2. Current verified baseline

The following points are grounded in the repository history and project decisions available on 2026-12-26:

- The agency website and reusable master templates remain in `GkhnDgl/GD-Webdesign`.
- The public repository is currently published through GitHub Pages. Production migration to Netlify has not been completed.
- The agency website redesign PR #51 was merged on 2026-12-26. Its merge does not by itself prove every live-host behavior or production acceptance.
- The package and pricing alignment PR #54 was merged on 2026-12-26.
- Master Template A's configurable content model, `config.json`, JSON Schema, runtime validation, and automated tests were implemented and merged earlier. The recorded nine browser acceptance areas passed. The timed end-to-end setup benchmark through the future configurator remains outstanding.
- The public enquiry journey has been simplified. While GitHub Pages is the active host, form submissions are intentionally disabled and direct email is offered; a working production form receiver still needs to be configured and tested on the final host.
- The architecture, security, and approval boundaries are documented in `docs/architecture.md` and `docs/WORKFLOW.md`.
- Supporting business planning, financial assumptions, and legal/compliance verification topics are maintained in [business-model.md](./business-model.md), [financial-plan.md](./financial-plan.md), and [legal-compliance.md](./legal-compliance.md). These documents do not override the canonical roadmap, architecture, or workflow.

Do not treat the Netlify deploy preview, green CI, merged PRs, or a successful GitHub Pages workflow as proof that the final production launch has been completed.

## 3. Product and architecture decisions

### 3.1 Configurator and dashboard

- The configurator is a private application in its own private repository, hosted long-term on the owner's Raspberry Pi 5 and accessible only from the home LAN or existing FRITZ!Box WireGuard VPN. It is not an `/admin` area of the public agency website and has no public internet exposure.
- Authentication is required. The initial application is owner-only.
- The architecture must be template-independent from the beginning, but the first complete implementation scope is Template A.
- The configurator form must use the same data shape as the applicable template's `config.json` and reuse its schema/runtime validation rather than creating a parallel content model.
- The first delivery includes data entry, validation, draft saving/resuming, and live preview. Preview must support desktop/mobile and German/English without publishing.
- Saving a draft is not publishing and is not authorization to publish.
- Keep package selection independent from industry/template selection. The selected template determines the content structure; the selected package determines commercial capabilities.
- The agreed configurator architecture baseline is local-first Python 3 + Flask + SQLite, with local project-scoped media storage. It must remain functional without internet access; managed cloud services are not required for core workflows. These choices remain subject to Zero W compatibility and implementation verification.
- Authentication baseline: one owner account, no public registration. TOTP is disabled during development/testing; password-only login is permitted only on the trusted LAN/WireGuard VPN and only while no real customer data is stored. TOTP becomes mandatory before productive operation or entry of real customer data, whichever comes first; password-only access is then disabled. Sessions expire after 30 minutes of inactivity and have a 12-hour absolute maximum lifetime; expired sessions require a new password login and, in production, TOTP. Account recovery is allowed only with an unused single-use recovery code, whether the owner forgot the password or lost the authenticator; no password-only reset, administrator bypass, or alternative recovery channel is available. After recovery, require a new password and, in Phase 2, TOTP re-enrollment plus successful first-code verification before restoring productive access. During Phase 1, TOTP remains disabled, but recovery still requires an unused code and a new password. Generate 10 recovery codes per set, each with 12 cryptographically random characters and single-use semantics. Display a newly generated set only once, store only secure hashes server-side, and allow generation of a new set after successful recovery. Never log recovery codes or display stored codes again. Apply server-side login protection: 5 failed password attempts within a rolling 15-minute window trigger a 15-minute lockout; further failures during lockout extend it by 15 minutes, and successful sign-in clears the counter. Recovery-code submissions receive equivalent brute-force protection; counters persist across browser restarts/client sessions, errors do not reveal account/code validity, and secrets are never logged. In Phase 2, TOTP verification has its own server-side per-account rolling 15-minute failure counter: 5 invalid submissions trigger a 15-minute authentication lockout, and each further invalid submission during lockout extends it by 15 minutes from the latest failure. A successful TOTP verification clears the TOTP failure counter. Browser restarts, new sessions, or repeated password entry cannot reset or bypass it; errors do not reveal which authentication stage failed, and TOTP values are never logged. Initial password minimum is 4 characters by explicit owner decision; passwords use Argon2id with unique salts, commonly used/known-compromised passwords are rejected, and no mandatory character-class composition or periodic changes apply. This is a consciously accepted weaker initial policy; retain sign-in rate limiting and review the minimum with the owner before real customer data is used. Any increase requires a separate owner decision. Authenticator-device changes follow two distinct flows: planned changes require the current password and current valid TOTP, keep the old device active until a replacement is enrolled and verified, then invalidate the old TOTP secret and recovery codes and issue a new set of 10 codes; lost/defective-device recovery requires an unused recovery code and new password, invalidates the old TOTP secret, revokes all sessions, and restores productive access only after replacement enrollment and first-code verification. Both flows invalidate prior recovery codes and issue a new set of 10 codes, displayed once. Only one authenticator device may be active at a time. HTTPS uses a local certificate authority for LAN and WireGuard clients; client trust installation and certificate lifecycle must be tested.
- Draft handling separates debounced auto-save, manual save, and deliberate restorable historical versions. Media uploads initially allow JPEG, PNG, and WebP; SVG is excluded from the MVP. Agreed media limits are 20 MB per file, 8,000 px maximum width/height, 100 files and 250 MB total per project. Originals remain in private local storage; optimized website variants have EXIF metadata stripped. Export validates references and includes only referenced, approved assets.
- Export and publication are distinct. A local draft export packages configuration and referenced assets without publishing. Any future website publishing requires a separate explicit owner approval; approved media is copied into the customer repository and served by the customer's hosting (for example, Netlify).
- The configurator's privileged operations run server-side on the Raspberry Pi. Secrets must never be exposed in browser code or committed to Git. Netlify remains the target for the public agency website and customer websites, not the configurator.
- Delivery stages: (1) configurator form, validation, save/resume, and preview; (2) customer management/CRM; (3) controlled GitHub/Netlify project generation and further automation. Stages 2 and 3 follow the agency launch unless a later decision changes this sequence.
- The discovery record, Raspberry Pi Zero W test plan, and detailed Pi 5 hosting specification are maintained in [`docs/configurator-discovery.md`](./configurator-discovery.md) and [`docs/configurator-specification.md`](./configurator-specification.md).

### 3.2 Three master templates and industry coverage

| Template | Industry category | Core emphasis |
|---|---|---|
| A | Crafts and outdoor services | Visual presentation, services, references/gallery, contact |
| B | Local services and studios | Services/pricing, team, booking/contact |
| C | Gastronomy and food | Menu, opening hours, location and directions |

All three commercial packages (Starter, Business, and Profi / Growth) are offered across all three industry categories. This is a package-by-template matrix, not nine separate templates. Package definitions remain independent of template-specific sections.
The configurator combines the selected dimensions dynamically; package capabilities are centrally defined and evaluated against the selected template. Unavailable capabilities must be communicated clearly without fabricating template fields or forking the template contract (D-42).

### 3.3 Agreed commercial working baseline

| Package | Setup | Monthly | Included monthly content care |
|---|---:|---:|---:|
| Starter | €349 | €29 | 15 minutes |
| Business | €549 | €39 | 30 minutes |
| Profi / Growth | €899 | €59 | 30 minutes |

The package matrix is a commercial working baseline, not finalized contract wording. The current plan is to apply the Kleinunternehmerregelung under § 19 UStG, subject to eligibility and formal tax setup. The canonical package inclusions and exclusions are defined in `docs/architecture.md`: Business adds expanded sections, reference gallery/slider, WhatsApp contact, and enhanced local SEO; Profi / Growth adds one-time Google Business Profile review and optimization during initial setup (subject to customer access and authorization), Google Maps integration, and a direct Google review link or selected review tool. Profi / Growth includes 30 minutes of monthly content care. Ongoing profile administration, review monitoring/replies, recurring posts, active review campaigns, ongoing SEO campaigns, and ranking guarantees are excluded. The specific third-party review-tool choice, payment terms, and legal terms must be confirmed before contractual publication.

## 4. Availability and capacity assumptions

User-provided availability:

- Vacation through and including **2027-01-03**: 2–3 hours per calendar day.
- From **2027-01-04** onward: approximately 1 hour on normal working days.
- Weekends and public holidays: 2–3 hours per day.
- Public holidays are calculated for Baden-Württemberg, Germany.

Calculated capacity from 2026-12-26 through 2027-05-31 is approximately **214–271 hours** (planning midpoint: 242.5 hours). Through 2027-06-30 it is approximately **252–317 hours**. These are maximum planning envelopes, not commitments to work every available hour.

| Period | Normal weekdays | Weekend/public-holiday days or vacation days | Estimated capacity |
|---|---:|---:|---:|
| 2026-12-26 to 2026-12-31 | 0 | 6 vacation days | 12–18 h |
| January 2027 | 19 | 12 (9 weekend/holiday days plus 3 vacation days) | 43–55 h |
| February 2027 | 20 | 8 | 36–44 h |
| March 2027 | 21 | 10 | 41–51 h |
| April 2027 | 22 | 8 | 38–46 h |
| May 2027 | 18 | 13 | 44–57 h |
| June 2027 | 22 | 8 | 38–46 h |

The estimate treats 2027-01-01 as part of the vacation period and counts 2027-01-06, 2027-03-26, 2027-03-29, 2027-05-06, 2027-05-17, and 2027-05-27 as Baden-Württemberg public holidays. Holidays falling on weekends are not double-counted.

Reserve approximately 1–2 hours per week for lead research and acquisition preparation when practical. This is parallel work and must not displace critical configurator/template milestones. Revisit this allocation if the technical schedule begins to slip.

## 5. Revised schedule and milestone register

The schedule deliberately moves the agency production launch to the end of the sequence. Month ranges are target windows and may be adjusted after phase estimates are validated.

| ID | Phase / outcome | Target window | Indicative effort | Status |
|---|---|---|---:|---|
| R0 | Confirm roadmap, scope, dependencies, and configurator specification | 2026-12-26 – 2027-01-10 | 8–12 h | Discovery documented; review and decisions open |
| R1 | Build private configurator foundation and complete Template A workflow | 2027-01-11 – 2027-02-28 | 60–80 h | Planned |
| R2 | Test Template A through configurator and run the single timed benchmark | 2027-03-01 – 2027-03-14 | 15–20 h | Planned |
| R3 | Build and integrate Master Template B | 2027-03-15 – 2027-04-11 | 25–35 h | Planned |
| R4 | Build and integrate Master Template C | 2027-04-12 – 2027-05-09 | 25–35 h | Planned |
| R5 | End-to-end system QA, defect correction, and user acceptance | 2027-05-10 – 2027-06-06 | 25–35 h | Planned |
| R6 | Agency website production readiness, hosting migration, and launch after approval | 2027-06-07 – 2027-06-30 | 15–20 h | Planned |
| P-L | Internal lead research and acquisition preparation | 2027-01-04 – 2027-06-30 | 1–2 h/week | Parallel, limited |
| P-CRM | CRM/customer management and automation | After agency launch | To be estimated later | Deferred |

Effort ranges are preliminary estimates, not measured historical delivery rates. The technical phases R0–R6 currently imply roughly 173–237 hours. The parallel lead-preparation allowance is additional and should be scaled to actual capacity. If the upper estimate proves realistic, prioritize release-critical functionality and move optional work rather than silently compressing testing or acceptance.

### Phase exit criteria

**R0 — Roadmap and specification**
- Scope, data contracts, user journeys, roles, preview boundaries, storage needs, provider decision criteria, and security model documented.
- Template A's existing schema/runtime behavior inspected and reused where appropriate.
- Separate repository and hosting boundaries retained.
- Open decisions and non-goals recorded before implementation begins.
- Raspberry Pi Zero W test plan reviewed; the selected Raspberry Pi 5 shopping list remains unpurchased until the Zero W test and hosting decision justify it.

**R1 — Configurator and Template A**
- Private authenticated configurator foundation exists in its separate repository/project.
- Template-independent extension points exist; Template A is the first fully supported template.
- Form fields map to the existing Template A configuration data contract.
- Validation errors are actionable and localized.
- Drafts can be saved and resumed.
- Live preview supports desktop/mobile and DE/EN without publishing.
- Save and publish are distinct operations; no publish action is implied by saving.
- Automated tests/build and security checks pass. No production customer data is used before access controls and provider terms are verified.

**R2 — Template A benchmark**
- Create a representative sample business through the configurator only.
- Record elapsed time, validation issues, missing fields, UX friction, and preview accuracy.
- Confirm the resulting configuration renders correctly in Template A.
- Compare the measured setup effort with the existing under-20-minute target; do not claim the target is met without a recorded timed run.
- Fix material issues before expanding to additional templates.

**R3 — Template B**
- Complete a client-neutral Template B for local services and studios.
- Integrate it through the same template-independent configurator contracts.
- Verify its unique content model, package capability handling, localized content, and preview.
- No separate package-specific template forks.

**R4 — Template C**
- Complete a client-neutral Template C for gastronomy and food.
- Integrate it through the same configurator architecture.
- Verify menu, opening hours, location/directions, localization, and responsive preview.
- Confirm all three packages can be selected with Template C without creating duplicate templates.

**R5 — System QA and user acceptance**
- Test all three templates through the configurator, including all package choices and relevant capability combinations.
- Verify draft save/resume, validation, preview isolation, language switching, and mobile/desktop views.
- Run automated tests and build; review accessibility, responsive behavior, localization, privacy, authorization, and security.
- Provide the user with a practical manual verification checklist. Record findings and evidence; fix failures and request re-test.
- Do not mark the release gate complete until all required checks are passed or explicitly resolved.

**R6 — Agency website production launch**
- Review the agency website content, package presentation, legal pages, public enquiry journey, and all links.
- Complete Netlify production configuration and test real form delivery, assets, redirects, headers, HTTPS, and critical journeys.
- Audit public Git history for secrets or personal data; rotate any exposed credentials before launch.
- Verify Netlify's least-privilege GitHub integration before changing source repository visibility.
- Change the source repository to private only with explicit user approval.
- Configure production domain/DNS and HTTPS only with explicit user approval.
- Retain GitHub Pages as fallback until Netlify production behavior is accepted; retire it only after explicit approval and successful verification.
- Obtain the user's final launch approval. No production deployment or consequential hosting change is authorized by this roadmap alone.

## 6. Parallel lead research and acquisition preparation

Permitted parallel work is limited to internal preparation:

- Define target-business criteria and research sources.
- Build a simple spreadsheet/lead list with source and minimum necessary business information.
- Qualify and prioritize prospects.
- Prepare demo concepts, offer explanations, and draft contact materials.
- Review applicable privacy and channel-specific marketing rules before any outreach.

A full CRM, automated scraping, bulk messaging, customer pipeline dashboard, and customer operations application are not part of the pre-launch critical path. Actual outbound contact and any external commitment require a separate decision and user approval in accordance with `docs/WORKFLOW.md`.

## 7. Deferred work after agency launch

The following work is intentionally outside the release gate:

1. **Lead research module:** a distinct Zentrale module for structured discovery, research, qualification, and prioritization of prospective businesses. This is separate from the website configurator. Its automated scope, data sources, privacy controls, and sequencing require a later specification.
2. CRM and customer management: lead/customer records, pipeline, research notes, tasks, contracts, domains, website status, service requests, and activity history.
3. Customer operations: post-contract onboarding channels and operational service tracking.
4. Controlled project automation: customer repository and Netlify project generation, with explicit confirmation before consequential actions.
5. Further dashboard roles, customer portal, advanced integrations, and automation.

Provider choices, data model details, effort, and sequencing for these items will be specified after the configurator and launch priorities are delivered. Do not start a parallel full CRM build that competes with the configurator.

## 8. Scope boundaries, risks, and change control

- The configurator is the first major development priority. Do not begin its implementation until the roadmap and its technical specification are agreed.
- Do not perform a manual Template A benchmark before the configurator is ready; the benchmark is performed once through the actual configurator workflow.
- All three templates must be complete and accepted before the agency website production launch.
- CRM completion is not a launch dependency.
- Lead research and acquisition preparation may run in parallel, but keep the allocation small and do not assume permission for outbound messages.
- The current GitHub Pages site remains the existing published route until the approved Netlify migration. The roadmap does not authorize migration, repository visibility changes, DNS changes, or production deployment.
- Keep customer-specific data and credentials out of the public agency repository and master templates.
- Do not choose Supabase or another provider without reviewing plan limits, security, access controls, retention, backups, and data-processing terms.
- Recalculate effort after R0 and after each phase. If capacity is insufficient, adjust optional scope or dates; do not remove quality gates or user acceptance to preserve a target date.
- All implementation and documentation changes follow the pull-request workflow in `docs/WORKFLOW.md`, targeting `main`. Do not commit directly to `main` or merge without explicit user review and approval.
- The selected Raspberry Pi 5 hardware setup is not ordered. The user explicitly withheld purchase approval; do not initiate an order or treat the shopping review as procurement authorization.
- The configurator's long-term Pi 5 hosting decision is recorded. The currently planned backup destination is exclusively a second external SSD at the same location; no additional off-site backup is currently planned or required, and this is not a recurring pre-production action item. If the business performs very well and grows substantially, the owner may revisit an additional backup at another location; the option is deferred, not permanently rejected. Backups must be encrypted before writing to that SSD, with the decryption key stored separately and access restricted to the owner. The agreed backup schedule is automated every 24 hours plus an on-demand backup before important changes, retaining 7 daily, 4 weekly, and 6 monthly copies. Implement a configurator backup-status view showing the last successful backup, latest attempt result, and due/overdue state. Persistently flag failed, incomplete, or overdue backups; define the exact overdue threshold and notification mechanism during implementation. Log restore tests separately from backup runs. An automated restore test must run monthly in isolation, and a documented manual full restore test to a separate location/device must pass before production use with real customer data. Recovery targets: RPO maximum 24 hours of data loss, aligned with the daily backup interval; RTO restore within 8 hours after a relevant outage. These are planning targets, not guaranteed service levels, and must be validated in restore exercises. If the backup SSD fails or becomes unavailable, show a prominent persistent warning and mark the destination unavailable. New backups count as protected only after a replacement drive is configured, encrypted before use, and a complete successful backup run is verified. Treat historical backups on the failed/unavailable SSD as unavailable until recovered and verified from a usable copy. For primary SSD failure, mark the configurator unavailable, replace the primary drive, prepare a clean supported system/application installation, and restore the latest successful verified backup from the separate backup SSD as a consistent database-and-media set. Preserve the failed primary SSD unchanged until potentially recoverable data has been assessed. Before returning to service, verify database integrity, projects/drafts, media references, owner login, DE/EN desktop/mobile preview, and a successful new backup run. Record the restore point, recovery duration, verification evidence, and any data loss against the 8-hour RTO target. If both primary and backup SSDs are unavailable, treat the event as potential complete data loss: preserve both drives without formatting or reusing them, assess recovery (including specialist recovery where justified), and search for another independently verified copy. Restore only recovered and verified data; never represent an empty rebuild as successful recovery. If no usable copy exists, document the permanent-loss risk and require the owner's separate decision before a clean rebuild. RPO/RTO targets are not assumed achievable in this scenario.

## 9. Related business planning documents

- [business-model.md](./business-model.md) — positioning, target groups, acquisition preparation, and onboarding principles.
- [financial-plan.md](./financial-plan.md) — provisional cost, contribution, break-even, growth, and capacity assumptions.
- [legal-compliance.md](./legal-compliance.md) — open legal, privacy, contract, marketing, and launch-verification topics.

These are supporting references. This file remains the single canonical source for priorities, milestones, schedule, and release gates; `docs/architecture.md` remains canonical for technical architecture and package definitions.

## 10. Planning review and next checkpoint

This roadmap records the decisions agreed through 2026-12-26 and the initial configurator/hardware discovery from 2026-12-27. It is a planning baseline and still needs user review before the configurator specification and implementation begin.

At the next checkpoint:
- Review [`docs/configurator-discovery.md`](./configurator-discovery.md), including the hosting discrepancy and open decisions.
- Confirm the Raspberry Pi Zero W test scope and required evidence.
- Review the Pi 5 hosting specification and resolve the remaining backend, authentication, persistence, backup, and preview decisions.
- Re-estimate R1–R6 based on the actual existing Template A implementation and chosen backend/hosting options.
- Only then create focused implementation tasks for the configurator.


---

## 10. Configurator specification completion

PR #60 is the working documentation PR for completing the configurator specification. The master decision register and ordered backlog live in [the configurator specification](./configurator-specification.md#15-specification-completeness-register-and-decision-backlog). Continue one topic at a time in dependency order; after each owner-approved decision, update the specification, discovery record, and roadmap in the existing PR.

**O-02 project statuses approved (2026-12-27):** The seven statuses are **Neuer Kontakt**, **Erstkontakt**, **Angebot / Abstimmung**, **Beauftragt**, **In Umsetzung**, **Abgeschlossen**, and **Verloren / Abgebrochen**. Status changes are manual, may occur at any time, and are automatically recorded in Project History with old/new value, timestamp, owner, and optional comment. Follow-up dates/tasks are independent of status; archiving is a separate action and archived projects remain accessible; website draft/publication state is separate from project status; prospective leads may begin as **Neuer Kontakt** projects and transition into active website projects without losing history. Duplication is agreed under D-39: create an independent project with a new UUID and fresh timestamps; copy the editable name with “(Kopie)”, template, package, current website draft/configuration, and project-associated media; do not copy customer/contact metadata, internal customer notes, Project History, or source status; start the duplicate in **Neuer Kontakt** and leave the source unchanged. Deletion is agreed under D-40: archive first; then move to trash for 30 days with restore to archived state; after 30 days automatically and permanently delete project metadata, drafts/configuration, project-owned media, and Project History. Require confirmation using the project name. Undo for ordinary changes/actions remains open under O-02.

**Current phase:** specification in progress. Agreed baseline decisions are recorded; P0 and P1 details remain. Do not begin substantial implementation until the specification completion gate is met and the owner separately authorizes implementation.

**O-01 decisions recorded:** The owner approved an overarching private **GDesign Zentrale** with its own start/dashboard and navigation. The website configurator is its first module; the existing configurator scope and agreed decisions are retained and architecturally placed inside the Zentrale rather than restarted. The configurator supports an unrestricted multi-project workspace with a central project overview and independent projects. Agreed under O-02: each project receives an automatically generated, immutable UUID; its freely editable display name need not be unique. Remaining lifecycle rules (project metadata, statuses, duplication, archiving, deletion, and undo) continue under O-02.

Lead research is a separate future module of the Zentrale, not a feature embedded in the configurator. The current parallel work remains limited to internal/manual lead research and acquisition preparation. Automated lead research, CRM/customer management, and outreach workflows require later module-specific specifications and approvals. No automated or manual outbound contact is authorized by this decision.

**O-02.1 recorded:** immutable automatically generated UUID for internal identity; freely editable, non-unique display name for the owner-facing project name.

**O-02.2 recorded:** required project display name; optional customer/company name, industry, contact person, email, phone, website/domain, and general internal notes; automatic creation and last-modified timestamps. Customer metadata is separate from website draft/configuration data, and metadata edits must not silently alter historical drafts.

**Project History recorded:** each project has a chronological log for calls, emails, meetings, agreements, appointments, tasks, and notes, with date/time, type, participants, subject, summary, agreements, follow-up date, and status as supported fields. Upcoming appointments and due tasks appear on the Zentrale dashboard. Project history remains separate from website draft history.

**Calendar and reminder scope recorded:** the Zentrale remains product- and platform-independent. Project History is the core internal record of conversations, agreements, participants, appointments, and follow-ups. The user may maintain appointments and reminders manually in external applications (currently Apple Calendar/iCloud and Apple Reminders). No Apple-specific bridge, EventKit companion, or native Reminders integration is required. Optional simple, standards-based calendar exchange/synchronization is deferred under O-38 and may be revisited only if it is reliable and adds little complexity.

The O-02 undo approach is agreed under D-41: simple undo for ordinary reversible changes; dedicated recovery/reversal mechanisms for larger or destructive actions; no complex universal undo system; preserve Project History by recording reversals as new events. Exact scope, duration, and UI behavior remain implementation details for the implementation specification. Project statuses, duplication, and archive/trash deletion are also agreed. The Raspberry Pi Zero W feasibility work remains a later verification gate using synthetic data only. Pi 5 purchase and production setup require separate owner approval.


**EML intake and archive decisions (owner-approved 2026-12-27):** Use one shared Windows-accessible SMB folder for incoming and outgoing `.eml` files. The final Windows path is `\\gdesign-pi\\email-import`; it maps only to `/srv/gdesign/data/email/import/` on the primary application SSD. The `import/` directory itself is the drop location—there is no additional `incoming/` subfolder. A dedicated authenticated owner-only Samba account provides read/write access to that share; the Zentrale service accesses `processing/` and `archive/` locally, and neither is exposed over SMB. The exact storage layout is `/srv/gdesign/data/email/{import,processing,archive/YYYY/MM}`; SQLite remains outside the share in application data. A background scanner polls every 10 seconds and applies D-79's three stable observations 5 seconds apart before reading a file. D-84's bounded retry/recovery policy applies (1, 5, and 15 minutes; then Manual review required). The full Windows/Samba/Pi, restart/crash-recovery, and backup/restore behavior still requires verification on the actual setup. See D-77 through D-99 and the remaining O-41 verification gate.

## O-41 verification sequencing — documentation and acceptance only

The EML import workflow is partly specified under O-41 and D-77 through D-99. Its remaining verification is split into two gates so preparatory work can proceed without the target Pi, while real-environment acceptance remains explicit:

- **Phase 1 — pre-Pi preparation:** review the test matrix and use synthetic EML fixtures for automated scanner/stability/retry/idempotency tests, simulated process crashes/restarts, archive-integrity checks, and backup/restore procedure design. Record which properties remain impossible to prove without the target setup.
- **Phase 2 — actual Windows/Samba/Pi/SSD acceptance:** test UNC authentication and share boundaries from Windows, real interrupted SMB copies, filesystem permissions, the scanner/stability sequence, service and Pi restart recovery, retry exhaustion/manual retry, duplicate prevention, unchanged archive originals, and a complete isolated backup/restore. Capture evidence and resolve failures.

O-41 must remain **Partly specified** until Phase 2 passes. A fixture-based or simulated test is not evidence that the actual SMB, Pi, or SSD backup path works. This sequencing authorizes planning and documentation only—not implementation, Pi configuration, hardware purchase, production data import, or deployment. See the detailed acceptance matrix in docs/configurator-specification.md §15.3 and the execution notes in docs/configurator-discovery.md.
