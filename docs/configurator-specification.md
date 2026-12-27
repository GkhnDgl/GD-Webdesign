# Private Website Configurator — Functional and Technical Specification

**Status:** Draft for user review; not implementation authorization.  
**Updated:** 2026-12-27  
**Hosting decision:** Raspberry Pi 5 as the long-term private application host.  
**Related documents:** [Discovery and Pi test plan](./configurator-discovery.md), [Architecture](./architecture.md), [Roadmap](./roadmap.md)

## 1. Purpose and boundaries

Build one owner-operated configurator for preparing customer website configurations. It is an internal business tool, separate from the public agency website and separate from the later CRM/customer-operations dashboard.

The first complete integration is Master Template A. Templates B and C must be added to the same application later. The configurator does not publish customer websites in the MVP.

The configurator's long-term runtime host is the Raspberry Pi 5 (4 GB RAM) connected to the home network, preferably by Ethernet. Access is restricted to the owner's local network and the existing FRITZ!Box WireGuard VPN. It is not a public-facing service.

The existing Raspberry Pi Zero W is the first prototype/test target only. It is not the intended production host and its performance must not be used to predict Pi 5 capacity.

## 2. Hosting and system architecture

### 2.1 Target deployment

- Source code: a separate private GitHub repository for the configurator. Do not place application secrets or customer data in Git.
- Runtime: Raspberry Pi 5, 4 GB RAM, Raspberry Pi OS or another supported minimal Linux distribution, subject to the compatibility test.
- Network: Ethernet to the FRITZ!Box where practical. The owner accesses the application from the home LAN or through the existing WireGuard VPN.
- Exposure: no public port forwarding, no public admin endpoint, no public DNS requirement, and no direct internet exposure of the application.
- Application: browser-based UI plus a server-side application/API on the Pi. The server is the authority for authentication, authorization, validation, persistence, and preview access.
- Storage: primary application data on the selected SSD after physical integration and sustained-operation checks. Do not treat the microSD card as the primary production data store.
- Updates: deploy reviewed application releases from the private repository through a controlled update procedure. A Git push alone must not silently change a running production instance.
- Public agency and customer websites remain separate deployments. They are not hosted by this Pi.

The previous target of hosting the configurator in a separate Netlify project is superseded by this explicit user decision. Netlify remains relevant to the public agency website and customer websites, not as the configurator's runtime host.

### 2.2 Network and security boundary

- Permit access only from the trusted home LAN and the WireGuard VPN address/network range.
- Enforce firewall rules on the Pi and router. Verify that no router port-forwarding rule exposes the configurator.
- Require application authentication even when a request originates from the LAN or VPN.
- **Initial password policy:** Accept passwords with a minimum length of 4 characters for the initial configurator setup. Do not impose mandatory uppercase/lowercase/digit/symbol composition rules; allow long passphrases. Reject commonly used or known-compromised passwords. Do not require periodic password changes without a security reason. Store passwords only as Argon2id hashes with unique salts; never store or log plaintext passwords.
- **Security caveat:** A 4-character minimum is a consciously accepted initial usability/security trade-off and is materially weaker than a longer password. Retain sign-in rate limiting. Before the configurator is used with real customer data, explicitly review the minimum length with the owner; any increase (for example to 12 characters) requires a separate owner decision.
- Enforce authorization on every server-side read and write operation. The MVP has one owner account and no public registration.
- Use secure, HttpOnly, SameSite session cookies; protect state-changing requests against CSRF; and apply rate limits to sign-in. No public registration is available.
- **Authentication rate limiting and temporary lockout:** Count failed password sign-in attempts per owner account using a server-side rolling 15-minute window. After 5 failed attempts within that window, temporarily block further sign-in attempts for 15 minutes. Further failed attempts during the lockout extend the lockout by another 15 minutes from the latest failure. A successful sign-in clears the failed-attempt counter. Apply equivalent server-side throttling and lockout protection to recovery-code submissions so codes cannot be brute-forced; recovery attempts must not bypass or weaken sign-in protection. A browser restart or new client session must not reset the counters or lockout. Do not expose whether a username or recovery code exists in error responses. Record security-relevant failures without logging passwords, TOTP values, or recovery codes. **TOTP verification rate limiting and temporary lockout (Phase 2):** Count failed TOTP verifications per owner account on the server using a rolling 15-minute window. After 5 invalid TOTP submissions within that window, block further authentication attempts for the account for 15 minutes. Each further invalid TOTP submission during the lockout extends the lockout by 15 minutes from the latest failure. A successful TOTP verification clears the TOTP failure counter. Enforce the counter and lockout server-side so browser restarts, new client sessions, or repeated password entry cannot reset or bypass them. Do not reveal whether the password stage, TOTP challenge, or account state caused an authentication failure. Never log submitted TOTP values.
- **Session lifetime:** Automatically expire an authenticated session after 30 minutes of inactivity. Enforce an absolute maximum session lifetime of 12 hours, even if the session remains active. After expiry, require the owner to sign in again with the password and, during Phase 2, a valid TOTP code. Do not silently extend the absolute lifetime through activity.
- **Phase 1 — development and testing:** TOTP is disabled. Sign-in uses the owner username and password only. This phase is restricted to the trusted home LAN or WireGuard VPN, and real customer data must not be stored in the configurator. Secure sessions, server-side authorization, CSRF protection, and sign-in rate limiting remain mandatory.
- **Phase 2 — production readiness:** TOTP becomes mandatory before the configurator is put into productive operation or any real customer data is entered, whichever comes first. Password-only login must not remain available in this phase. Enrollment uses a QR code and is activated only after the owner enters a valid first TOTP code. Support Google Authenticator, Microsoft Authenticator, and Aegis. Generate one-time recovery codes and document their secure owner-controlled storage before enabling production access. **Account recovery:** Recovery is possible only by presenting an unused recovery code; there is no password-only reset, administrator bypass, or alternative recovery channel. This applies when the owner forgets the password or loses access to the authenticator. Each code can be used once and is invalidated after successful use. After recovery, require the owner to set a new password and, in Phase 2, enroll TOTP again and verify a valid first code before restoring productive account access. In Phase 1, keep TOTP disabled in accordance with the development policy; recovery still requires an unused recovery code and a new password. Generate **10 recovery codes per set**. Each code consists of **12 cryptographically random characters** and is single-use. Display a newly generated set only once; store only secure hashes server-side. After a successful recovery, allow the owner to generate a new set. Never log recovery codes or display a stored code again. **Authenticator-device changes:** For a planned change, require the current password and a valid TOTP from the currently enrolled authenticator. The owner initiates the change in account settings; the application generates a new enrollment QR code. Keep the existing authenticator active until the new device has been enrolled and a valid TOTP from it has been verified. Only after successful verification, invalidate the old TOTP secret and all existing recovery codes, then generate a new set of 10 recovery codes and display it once. For a lost or defective authenticator, use the existing recovery-code-only account recovery process: require an unused recovery code, require a new password, invalidate the old TOTP secret, revoke all existing sessions, enroll a replacement authenticator via QR code, and verify its first valid TOTP before restoring productive access. Then generate a new set of 10 recovery codes and display it once; all previous recovery codes remain invalid. **Only one authenticator device may be active for the owner account at a time.**
- Use HTTPS for browser-to-application traffic on both the LAN and WireGuard VPN. The selected approach is a local certificate authority (CA); install and trust its root certificate on each client device. WireGuard encryption is an additional network boundary, not a substitute for application authentication.
- The service must work locally without an internet connection. Login, project editing, draft persistence, preview, DE/EN switching, and export must not depend on a cloud service, external API, CDN, or remote font provider.
- Keep the configurator reachable only over the trusted LAN or WireGuard VPN. No public port forwarding or public admin endpoint.
- Do not store credentials, session secrets, API keys, or private customer assets in frontend code, Git, or logs.
- Keep the application unavailable by default if VPN/network access is unavailable; do not create an unauthenticated fallback.
- Record security-relevant events (sign-in attempts, session changes, draft create/update/delete, backup and restore, configuration export) without logging passwords, tokens, or unnecessary personal data.

### 2.3 Backend and persistence decision

**Selected backend and persistence baseline:** Python 3 with Flask and SQLite. This is the agreed target architecture for the prototype and the Pi 5 application, subject to compatibility and operational verification. Keep database access server-side, use transactions, configure safe journaling, and back up using a consistent method. Do not add Supabase, containers, PostgreSQL, or other infrastructure by default.

The local-first requirement is binding: core functionality must remain available without internet access. SQLite stores project/configuration metadata and draft state; uploaded media is stored as files in a controlled local per-project/per-draft storage area. The database stores references and metadata, not image binaries.

### 2.4 Availability and operational limitations

This is an owner-operated home-hosted internal tool, not a high-availability service. It depends on home power, router, internet connectivity for remote VPN access, and the Pi itself. During outages, the configurator may be unavailable. Document a recovery procedure and avoid promising customer-facing uptime or using it as a public customer portal.

## 3. User roles and workflow

### MVP role

- One owner account.
- No customer login, public registration, staff roles, or external sharing.
- All draft records are private to the owner.

### Project workspace and multi-project support

- The owner may create and maintain an unrestricted number of website projects; there is no one-project-only limit in the MVP.
- Multiple projects may coexist and remain independently editable. The owner can switch between projects and resume work on any of them.
- After authentication, open the **GDesign Zentrale dashboard** as the default landing page. It provides a cross-project overview and surfaces upcoming appointments, due tasks/follow-ups, and important system or backup warnings.
- The persistent main navigation provides access to the dashboard, website projects/project overview, the website configurator (in the context of a selected project), and settings. Future modules such as lead research and CRM may appear only when specified and implemented; they are not part of the configurator MVP.
- The separate **project overview** lists all website projects and provides actions to search/filter, create, open, switch between, and resume projects.
- Each project keeps its own selected template, package, draft/configuration state, and associated media. Changes in one project must not overwrite or leak into another project.
- The owner-only model remains unchanged: multi-project support does not introduce multiple user accounts, staff roles, or external sharing.
- Each project has the following metadata: a required display project name; optional customer/company name, industry, contact person, email address, phone number, website/domain, and general internal notes; creation and last-modified timestamps are generated automatically.
- Only the display project name is required. Other customer metadata may be added or updated later.
- Customer/project metadata is stored separately from website draft/configuration data. Updating customer details must not silently modify an existing or historical website draft.
- Each project has a chronological **Project History** for dated interactions and operational records, including calls, emails, meetings, agreements, appointments, tasks, and other notes. Entries can record date/time, type, participants, subject, summary, agreements, follow-up date, and status. Entries remain separate from website draft history and do not alter website configuration.
- Planned appointments and due tasks feed the Zentrale dashboard for upcoming items and reminders. Detailed reminder delivery and calendar synchronization behavior remain open.
- Project lifecycle details are tracked under O-02. The status model, duplication, archive/trash deletion with a 30-day recovery period, and simple undo/reversal approach are agreed; exact undo scope and UI behavior remain implementation details.

### Main journey

1. Authenticate and land on the GDesign Zentrale dashboard.
2. Review project overview information, upcoming appointments, due tasks/follow-ups, and system/backup warnings.
3. Open the project overview from the main navigation, or create a new website project.
4. Open an existing project or resume work; create a new website draft within the selected project.
5. Select an industry template (A initially; B and C added later).
6. Select a commercial package independently (Starter, Business, Profi / Growth).
7. Enter the business identity, contact, branding, SEO, localized copy, template-specific sections, media references, CTAs, and legal text.
8. Receive inline validation feedback and a clear completion status.
9. Save the draft; reopen and continue later.
10. Preview the configuration in German and English, at desktop and mobile viewport sizes.
11. Review the generated template configuration and its referenced media.
12. Use the distinct **Export draft** action to create a local export package/structure containing only the selected configuration and referenced, approved assets. Export does not create or modify a customer repository, deploy a website, or make content public.

**Publish website** is a separate future workflow, outside the MVP, requiring a distinct explicit owner approval immediately before consequential GitHub/Netlify actions. Export approval is not publishing approval. For a later approved publication workflow, required media files are copied from the configurator's private local storage into the respective customer repository (for example, under `assets/images/`). The generated configuration uses relative paths to those exported files. Netlify builds and serves the website from the connected customer repository; the configurator Pi does not serve the public customer media.

No publish, repository creation, Netlify deployment, domain/DNS change, customer email, invoicing, or payment action is included in the MVP.

## 4. Template and package model

- Template and package are independent dimensions.
- The selected template determines the schema and content sections.
- The selected package determines commercial capabilities and package-specific guidance; it must not fork the template or alter the underlying template schema without a documented template requirement.
- All nine combinations (three packages × three industry templates) are intended to be available after Templates B and C are integrated.
- The configurator combines the selected template and package dynamically; do not implement nine separate template/package variants or forks.
- Package capabilities are defined centrally and evaluated against the selected template. Clearly communicate when a package capability is not available for the selected template/package combination; do not invent unsupported template fields or imply that an unavailable feature is configured.
- Template-specific fields and validation remain governed by the selected template's own contract. Package selection must not silently mutate or fork that contract.
- Model package capability definitions centrally. Business inherits the meaningful Starter capabilities; Profi / Growth inherits the meaningful Business capabilities, subject to the agreed definitions in `docs/architecture.md`.
- Treat `docs/architecture.md` as the canonical source for the current package prices, included services, monthly care allowances, and exclusions. Keep configurator labels, package capability data, and generated package summaries aligned with it. Current care allowances are Starter 15 minutes, Business 30 minutes, and Profi / Growth 30 minutes per calendar month.
- Profi / Growth includes a one-time Google Business Profile review and optimization during initial setup (subject to customer access and authorization), Google Maps integration on the website, and a direct Google review link or an appropriately selected review tool. It does not include ongoing profile administration, review monitoring/replies, recurring profile posts, active review campaigns, ongoing SEO campaigns, or ranking guarantees.
- Do not fabricate unavailable template fields. A template-specific form is generated from an explicit field map and its validated schema.

## 5. Template A field mapping

Use the existing `templates/one-pager-boilerplate/config.json`, `config.schema.json`, and runtime behavior as the initial contract. The configurator must produce a valid configuration in that exact shape.

| Configuration path | UI group | Expected controls / behavior |
|---|---|---|
| `business.name` | Business identity | Required text |
| `business.legalName` | Business identity | Required text |
| `business.legalForm` | Business identity | Required text/select after supported values are defined |
| `business.phone` | Contact | Required phone; validate using template contract |
| `business.email` | Contact | Required email |
| `business.address.street` | Address | Required text |
| `business.address.postalCode` | Address | Required text |
| `business.address.locality` | Address | Required text |
| `business.address.region` | Address | Optional text |
| `business.address.country` | Address | Required text |
| `branding.logo.image` | Branding | Optional asset reference; upload/storage mechanism remains to be selected |
| `branding.logo.alt.de/en` | Branding | Required localized alt text when logo exists |
| `branding.primaryColor` | Branding | Required six-digit HEX color |
| `branding.primaryHoverColor` | Branding | Required six-digit HEX color |
| `branding.primaryLightColor` | Branding | Required six-digit HEX color |
| `branding.accentColor` | Branding | Required six-digit HEX color |
| `seo.title.de/en` | SEO | Required localized text |
| `seo.description.de/en` | SEO | Required localized text |
| `content.hero.*` | Hero | Localized badge, title, subtitle; 1–4 metrics with localized value and label |
| `content.services.*` | Services | Localized section copy; 1–12 services; optional localized highlights, up to 8 per language |
| `content.process.*` | Process | Localized section copy; 1–8 steps |
| `content.about.*` | About | Localized section copy; 1–6 features |
| `content.gallery.*` | Gallery | Localized section copy; 1–12 items with asset, alt, title, description |
| `content.contact.*` | Contact | Localized eyebrow, title, description |
| `content.footer.tagline` | Footer | Localized tagline |
| `ctas[]` | Calls to action | Up to 3; unique ID, allowlisted placement/style/type and localized label |
| `legal.imprintDetails.de/en` | Legal | Required localized content; owner must review actual business details |
| `legal.privacyDetails.de/en` | Legal | Required localized content; owner must review actual processing details |

The exact nested object keys and allowed values must be taken from the checked-in JSON Schema. This table is a UI grouping and field map, not a replacement schema. Add automated contract tests that compare generated output with the schema and runtime validator.

### Asset handling

- Uploads are stored locally on the Pi in a controlled, project-scoped media area. SQLite stores file references and metadata only.
- The initial accepted formats are JPEG, PNG, and WebP. SVG is excluded from the MVP to avoid active-content risks.
- MVP upload limits: **20 MB per file**, **8,000 px maximum width**, **8,000 px maximum height**, **100 media files per project**, and **250 MB total media storage per project**. Enforce limits server-side and reject files that exceed any individual or project quota.
- Do not accept arbitrary filesystem paths or arbitrary remote URLs as trusted assets.
- Validate actual file content (not only the supplied extension or MIME type), safely decode images, enforce file-size and dimension limits, generate safe uniform filenames, prevent path traversal, and keep uploads outside executable application directories.
- Keep the original uploaded files in private local storage. Generate optimized website-ready image variants for preview/export; strip EXIF metadata, especially GPS/location data, from the generated website variants. Do not expose the private originals in exports.
- Validate every referenced asset before export. Export only assets referenced by the selected draft and explicitly approved for export; omit unused project media.
- Preview may access only the selected draft's authorized assets.
- Do not upload real customer assets during the Zero W prototype.
- Verify the limits, image processing, storage behavior, and performance on the Zero W prototype; repeat relevant compatibility/performance checks on the Pi 5 before production use.

## 6. Localization and validation

- Customer-facing content is stored in both German and English in the configuration.
- General configurator UI, help text, errors, and accessibility labels use separate `locales/de.json` and `locales/en.json` files.
- Keep locale key structures aligned and add automated tests for parity.
- Validate on the client for usability and on the server as the trust boundary.
- Use the existing JSON Schema as the authoritative structural contract; avoid maintaining an independent handwritten validation rule set.
- Reuse the template's runtime validation where possible. If the current runtime validator and JSON Schema disagree, resolve the contract discrepancy in a separate reviewed change before relying on it.
- Render text as text; never interpret customer content as HTML or executable code.
- Provide field-level errors and a summary; preserve entered data after validation errors.
- Validate email, phone, HEX colors, stable unique IDs, CTA allowlists, and asset references according to the schema and template runtime.

## 7. Draft lifecycle and data protection

Draft states:
- `draft`: editable, not approved for export.
- `ready_for_review`: required fields pass validation; owner review remains required.
- `approved_for_export`: explicit owner action; still not published and not permission to deploy.

The MVP must not imply that `approved_for_export` is customer approval or publication approval.

Required behavior:
- Create, list, open, edit, save, and delete drafts.
- Auto-save changed draft data after a short debounce (initial target: 1–2 seconds), with visible save status and last-saved timestamp.
- Provide an explicit manual Save action.
- Auto-save updates the current working draft; it must not create a historical version for every keystroke. Create restorable historical versions at deliberate/manual save points or other explicitly defined milestones.
- Allow the owner to inspect and restore a prior version without silently overwriting the current draft.
- Prevent accidental overwrites where two browser sessions edit the same draft (optimistic version check or equivalent).
- Keep a minimal audit trail for material state changes.
- Define retention and deletion before real customer data is entered.
- Minimize personal data; store only information needed to prepare the website configuration.
- Provide a documented export that contains only the selected draft's configuration and approved assets, not credentials or internal records.

## 8. Preview isolation

- Preview uses the same template contract and rendering behavior as the target template.
- It must not publish files or make draft content publicly accessible.
- Serve preview through an authenticated, short-lived, draft-scoped route or equivalent access-controlled mechanism.
- Prevent indexing (for example, noindex headers/meta) and avoid public cache storage.
- Validate preview inputs server-side before rendering.
- Keep preview execution isolated from the configurator origin where practical; do not execute arbitrary customer-supplied scripts or HTML.
- Support DE/EN and desktop/mobile viewport presets.
- Clearly label the preview as an internal draft preview.

## 9. Backups, recovery, and maintenance

**Initial backup destination decision:** Use exclusively a second external SSD as the backup destination for the initial setup. Do not configure cloud/off-site backup at this stage. The backup SSD must be physically separate from the primary application SSD and must not be treated as part of the same storage device.

Before production use with real customer data:
- Encrypt each backup before it is written to the second external SSD; do not rely solely on filesystem/device encryption of the destination drive.
- Keep the backup decryption key separately from the backup data, using a secure password manager or a separate securely stored medium. Never place the key on the backup SSD or inside the backup set.
- Restrict access to the key to the owner and document a recovery method so backups remain decryptable if the primary device fails.
- Create automated encrypted backups of the database and required private media on the second external SSD.
- Run an automated backup every 24 hours. Create an additional on-demand backup before important system, application, or data changes.
- Retain 7 daily backups, 4 weekly backups, and 6 monthly backups; define the exact rotation and calendar-boundary behavior during implementation so retention is predictable and storage use is bounded.
- Provide a backup status view in the configurator showing the timestamp of the last successful backup, the result of the most recent attempt, and whether the next scheduled backup is due or overdue.
- Persistently flag failed, incomplete, or overdue backups so the owner sees the warning on the next visit; do not silently treat a failed or incomplete backup as successful. Define the precise overdue threshold and any notification mechanism during implementation.
- Record restore-test executions separately from backup runs, including timestamp, test scope, result, and any error details needed for diagnosis.
- Run an automated restore test once per month against a separate test directory or test device; verify that the restored database and media are readable and internally consistent without overwriting production data.
- Before production use with real customer data, complete an additional manual full restore test to a separate location/device and document the result.
- Set the recovery point objective (RPO) to a maximum of 24 hours of data loss. This is the target maximum age of recoverable data after an incident and aligns with the daily backup interval; the actual achievable point depends on the latest successful backup.
- Set the recovery time objective (RTO) to restore the configurator within 8 hours after a relevant outage. This is a planning target, not a guaranteed service level; validate it in restore exercises and document any limitations.
- Document the restore procedure, test evidence, and recovery steps for primary-device failure.
- Define a recovery checklist for primary SSD failure, backup SSD failure, power loss, router failure, OS corruption, and accidental deletion.
- If the backup SSD fails or becomes unavailable, display a prominent persistent warning and record the backup destination as unavailable. Do not report new backups as protected until a replacement drive has been configured, encrypted before use, and a complete successful backup run has been verified.
- Treat all historical backups on a failed or unavailable backup SSD as unavailable until they have been recovered and verified from a usable copy. Do not imply that those restore points remain accessible.
- **Primary SSD failure recovery:** Treat the configurator as unavailable and do not continue normal operation against a failed or unreliable primary drive. Replace the primary SSD and prepare a clean, supported system/application installation. Keep the failed drive unchanged and do not format or reuse it before any potentially useful data has been assessed.
- Restore the latest successful, verified backup from the separate backup SSD, restoring the SQLite database and required media as one consistent recovery set. Do not mark the configurator operational merely because files were copied.
- Before reopening access, verify database integrity, project/draft availability, media files and references, owner authentication, and the DE/EN desktop/mobile preview. Also verify that the backup destination is recognized and a new backup can complete successfully.
- Record the incident, backup restore point, elapsed recovery time, verification results, and any data loss. The 8-hour RTO remains the recovery target and must be measured in restore exercises.
- **Simultaneous primary and backup SSD unavailability:** Treat this as a potential complete data-loss incident. Do not initialize an empty configurator and present it as a successful recovery, and do not overwrite either failed drive. Preserve both devices and assess whether specialist data recovery is appropriate. Recovery is possible only if usable data can be recovered from one or both devices or another independently verified copy exists. If no usable copy can be recovered, record the data loss explicitly and require the owner's separate decision before any clean rebuild; clearly identify that projects, drafts, and media may be permanently lost. The RPO/RTO targets cannot be assumed achievable in this scenario.
- OS and application security updates on a defined maintenance cadence.
- Restrict administrative access and remove unused services.
- Use a reliable power supply and cooling; assess safe shutdown behavior and power-loss risk.

**Known limitation and scope decision:** The second external SSD at the same location is the only backup destination currently planned. It does not protect against events that affect both devices at that location, such as theft, fire, or major water damage. No additional off-site backup is currently planned or required for the initial business setup; do not keep this as a recurring pre-production action item. If the business performs very well and grows substantially, the owner may reopen the question of an additional backup at another location. This is deferred, not permanently rejected.

The same SSD, its partitions, or the Pi's microSD card do not count as an independent backup. No real customer data may be used until backup and restore acceptance criteria pass.

## 10. Raspberry Pi Zero W prototype and Pi 5 acceptance

### Zero W prototype scope

Use synthetic data only. Verify:
- clean OS setup and repeatable boot;
- application starts and restarts reliably;
- owner login and authorization;
- create/edit/save/reopen a draft;
- server-side schema validation and generated JSON;
- DE/EN switching and basic preview;
- access from LAN and, if feasible, WireGuard VPN;
- no public port exposure;
- memory, CPU, storage and response-time observations;
- behavior after reboot and simulated network interruption.

Record exact software versions, test steps, elapsed time, resource observations, failures, and screenshots/log excerpts with secrets removed. Mark unsupported or too-slow behavior honestly; the Zero W is only a feasibility gate.

### Pi 5 target acceptance

After the Zero W prototype and a later explicit hardware purchase approval:
- verify Ethernet connectivity and VPN-only remote access;
- verify SSD detection, filesystem, sustained reads/writes, temperature and power stability;
- run the same functional suite on Pi 5;
- test expected owner workflow responsiveness with representative synthetic drafts;
- test service restart, OS reboot, backup, restore, and loss-of-network behavior;
- verify firewall state and absence of public exposure;
- record CPU/RAM/disk usage under representative use.

No hardware order is authorized by this specification.

## 11. Non-functional requirements

- Mobile-first, accessible interface with keyboard operation and clear focus.
- Responsive layout at 375/390 px mobile, tablet, and desktop breakpoints.
- Avoid unnecessary dependencies; use the existing project stack where appropriate (semantic HTML, Tailwind CSS, vanilla JavaScript, JSON i18n), unless a server-side runtime is justified and explicitly documented.
- Keep UI, template field maps, package capability definitions, persistence, and preview responsibilities separated.
- Automated tests for schema contract, validation, draft lifecycle, authorization, localization parity, and preview access boundaries.
- No secrets or real customer data in source control, fixtures, logs, or test output.

## 12. Explicitly deferred

- Customer portal, multi-user roles, staff access.
- Full CRM, lead pipeline, acquisition automation, customer operations dashboard.
- Automatic customer repository creation, Netlify project creation, domain/DNS changes, or publishing.
- Public internet access to the configurator.
- Billing, payments, accounting, or contract management.
- AI-generated copy without owner review.
- Real customer data before security, retention, backup, and restore acceptance.

## 13. Remaining decisions before implementation

The authoritative, prioritized list of remaining decisions is maintained in **Section 15.2 (O-01–O-37)** below. This section is intentionally not a second checklist, to prevent conflicting or stale status records.

## 14. Acceptance criteria for this specification

The specification is considered complete only when the completion gate in **Section 15.4** is met. In particular:
- Every P0 decision is agreed or explicitly marked not applicable with an owner-approved rationale.
- The existing Template A schema and runtime validator have been inspected and mapped.
- P1 verification plans include observable acceptance criteria and pass/fail thresholds.
- Security, privacy, backup, hosting, and publishing boundaries remain consistent.
- The owner explicitly accepts the consolidated specification.
- Implementation, hardware purchase, production deployment, and publishing each remain separate authorization decisions.

---

**TOTP clock drift decision (owner-approved 2026-12-27):** Accept codes from the current 30-second window and one adjacent window before and after (±30 seconds). Synchronize the Pi clock with NTP whenever network connectivity is available and display a clear warning when synchronization is unavailable.

## 15. Specification completeness register and decision backlog

**Purpose:** This is the master index for completing the configurator specification before implementation authorization. It distinguishes decisions already agreed from areas that still require product/technical decisions. A topic is not considered fully specified merely because its heading exists. The detailed requirements in Sections 1–14 remain authoritative; this register provides status, priority, and sequence.

**Status vocabulary**
- **Agreed:** owner decision recorded; implementation detail may still need verification.
- **Partly specified:** baseline exists, but material behavior or edge cases remain to be decided.
- **Open:** requires discussion and an explicit decision.
- **Verification:** decision exists, but must be proven on hardware or in a prototype.
- **Deferred:** deliberately outside the MVP.

### 15.1 Agreed decisions — baseline

| ID | Area | Status | Recorded baseline |
|---|---|---|---|
| D-01 | Purpose and ownership | Agreed | Private, owner-operated configurator; one owner account; no customer portal, public registration, staff roles, or external sharing. |
| D-02 | Hosting and access | Agreed | Raspberry Pi 5 (4 GB) long-term host; home LAN or existing FRITZ!Box WireGuard only; no public port forwarding or public admin endpoint. |
| D-03 | Prototype device | Agreed | Existing Raspberry Pi Zero W first for feasibility/compatibility; not the production target; use synthetic data only. |
| D-04 | Backend | Agreed | Python 3 + Flask + SQLite; subject to prototype compatibility and operational verification. |
| D-05 | Frontend | Agreed | Semantic HTML5, Tailwind CSS, vanilla JavaScript; mobile-first and accessible. |
| D-06 | Local-first behavior | Agreed | Core workflows work on LAN without internet: login, edit, save/load, DE/EN, preview, and export. Remote access uses WireGuard. |
| D-07 | TLS | Agreed | Local certificate authority and HTTPS for LAN/VPN; trust root certificate on client devices. |
| D-08 | User/account baseline | Agreed | One owner/admin account; username/password; no registration; server-side authorization and sessions. |
| D-09 | Password policy | Agreed | Minimum 4 characters initially; no mandatory character composition; reject common/known-compromised passwords; Argon2id hashes with unique salts; no routine forced rotation. Reassess before real customer data. |
| D-10 | TOTP phases | Agreed | Phase 1 test: TOTP disabled/optional, password login only, synthetic data and private access. Phase 2 production: TOTP mandatory before real customer data or productive operation. |
| D-11 | TOTP compatibility | Agreed | QR enrollment; Google Authenticator, Microsoft Authenticator, and Aegis compatibility; activate only after first valid code. |
| D-12 | TOTP clock tolerance | Agreed | Accept current 30-second window plus one adjacent window before and after (±30 seconds); synchronize Pi clock with NTP whenever network is available; clearly warn if synchronization is unavailable. |
| D-13 | Recovery codes | Agreed | 10 codes per set, 12 cryptographically random characters each, single use, displayed once, hashes only stored; regenerate after successful recovery. |
| D-14 | Session lifetime | Agreed | 30-minute inactivity timeout and 12-hour absolute maximum. |
| D-15 | Authentication lockout | Agreed | Password: 5 failures in rolling 15 minutes → 15-minute lockout; further failures extend from latest failure. Equivalent server-side recovery-code protection. TOTP in Phase 2: separate 5-in-15-minute counter and 15-minute lockout with same extension rule. Success clears the respective counter. |
| D-16 | Account recovery | Agreed | Only unused recovery code; no password-only reset, admin bypass, or alternate recovery channel. Set new password; in Phase 2 re-enroll and verify TOTP before productive access. |
| D-17 | Authenticator replacement | Agreed | Planned replacement requires current password + current TOTP and verification of new device before old secret is invalidated. Lost device uses recovery code, revokes sessions, re-enrolls TOTP, and issues a new recovery set. One active authenticator at a time. |
| D-18 | Data persistence | Agreed | SQLite for project/configuration/draft metadata; local project-scoped files for media. |
| D-19 | Save model | Agreed | Debounced auto-save (initial target 1–2 seconds) updates current draft; explicit manual save; deliberate save points create restorable history. Show status/time and prevent stale overwrites. |
| D-20 | Media policy | Agreed | JPEG/PNG/WebP only; SVG excluded. 20 MB/file; 8,000 × 8,000 px maximum; 100 files/project; 250 MB/project. Validate content, safely decode, safe filenames, prevent traversal. Keep private originals; generate optimized variants; strip EXIF from website variants. |
| D-21 | Export boundary | Agreed | Local export only; selected draft plus referenced and approved assets. No repository changes, deployment, DNS, or publication. |
| D-22 | Publishing boundary | Agreed | Separate future workflow, outside MVP, requiring distinct explicit owner approval immediately before action. Customer hosting serves published assets; Pi remains private. |
| D-23 | Backup destination | Agreed | Exclusively a second external SSD, physically separate from primary SSD, at the same location. No off-site/cloud backup in initial setup; revisit only if business grows substantially. |
| D-24 | Backup protection | Agreed | Encrypt each backup before writing; key stored separately in password manager/secure medium, never on backup SSD or in backup set; owner-only key access. |
| D-25 | Backup schedule and retention | Agreed | Automated every 24 hours plus manual before important changes; retain 7 daily, 4 weekly, 6 monthly. |
| D-26 | Recovery objectives | Agreed | Planning targets: RPO ≤24 hours; RTO ≤8 hours. Must be validated through restore tests; not service guarantees. |
| D-27 | Restore verification | Agreed | Monthly isolated restore test; full manual restore test before real customer data; verify database/media consistency and document results. |
| D-28 | Product/template strategy | Agreed | Template and package selections independent; Template A first, B/C later; all three packages across all three industry templates. |
| D-42 | Dynamic template/package composition | Agreed | Treat template and package as independent dimensions and dynamically combine them in one configurator. Support all nine combinations after Templates A, B, and C are integrated; do not create nine separate template/package implementations or forks. Define package capabilities centrally, evaluate them against the selected template, and clearly communicate unavailable capabilities without inventing unsupported template fields. The selected template's schema and validation contract remain authoritative. |
| D-43 | Zentrale dashboard as post-login landing page | Agreed | After successful authentication, the owner lands on the GDesign Zentrale dashboard, not directly in the project overview or configurator. The dashboard provides a cross-project overview and surfaces upcoming appointments, due tasks/follow-ups, and important system/backup warnings. Persistent navigation provides access to the dashboard, the separate website project overview, the selected-project configurator, and settings. Future modules such as lead research and CRM remain separate and are not included in the configurator MVP. |
| D-44 | Dashboard project status and action overview | Agreed | Replace a fixed list of the five most recently edited projects with a compact status-based overview. Show counts for active project statuses (Neuer Kontakt, Erstkontakt, Angebot / Abstimmung, Beauftragt, In Umsetzung); selecting a status opens the project overview with that filter. An expandable status may show its projects, ordered by last modification, for direct access. Completed, lost and archived projects are not shown by default but remain accessible in the project overview. The dashboard must also make it immediately clear which projects currently require work, using due tasks and follow-ups, upcoming appointments and relevant project status; show the project and the reason for action, with direct access. Action items are independent of project status; do not infer a due task solely from a status. Action priority is: overdue tasks first, then tasks and appointments due today, then items in the next seven days. Within each group, sort by due date/time ascending, with the oldest overdue item first. Normal tasks can be completed directly from the dashboard without opening the project. Completion removes the task from the action list and is recorded in Project History. Show a brief confirmation with Undo for accidental clicks; no extra confirmation is required for ordinary tasks. Completion does not change project status. Appointments do not use the task completion control. Exact presentation remains to be specified. |
| D-45 | Unified guided customer workflow and status coupling | Agreed | Treat the customer lifecycle as one integrated workflow rather than separate, loosely connected status, checkpoint, and task systems. Every customer follows the same standard sequence of workflow phases and checkpoints by default. Each checkpoint has clear completion conditions and, where useful, concrete tasks. When the system can reliably verify completion (for example, required customer data has been entered and successfully saved), it marks the checkpoint complete and makes the next applicable step available. Subjective or external actions (for example, a call, customer decision, or offer sent) require owner confirmation or an appropriate recorded event; saving data alone must not falsely imply that an external action occurred. The seven project statuses in D-38 are the owner-facing phase labels mapped to the workflow; status changes automatically when the corresponding phase boundary is reached, rather than requiring duplicate manual status maintenance. Multiple detailed checkpoints may belong to one status. Allow the owner to skip or bypass a checkpoint, or take an exceptional path (for example, a direct order without a separate offer stage), with an optional reason and an auditable Project History entry. Manual correction/override remains possible and must not silently erase prior events. The workflow should always identify the next recommended action and provide its required information or checklist. Exact phase-to-status mapping, checkpoint definitions, branching rules, and completion conditions must be specified before implementation.

| D-29 | Existing Template A contract | Agreed | Reuse existing `config.json`, JSON Schema, and runtime validation; do not create a parallel model. Inspect actual contract before final mapping. |
| D-30 | Multi-project workspace | Agreed | Support an unrestricted number of independently editable website projects. Provide a central project overview and allow the owner to switch between and resume projects. Project lifecycle details remain open under O-02. |
| D-33 | Project identity | Agreed | Every project receives an automatically generated, unique, immutable UUID as its internal identifier. The owner-facing project name is freely chosen, editable at any time, and need not be unique. Internal data, media, drafts, and relationships use the immutable ID, not the display name. |
| D-34 | Project metadata | Agreed | Each project stores a required, freely editable display name and optional customer/company name, industry, contact person, email, phone, website/domain, and general internal notes. Creation and last-modified timestamps are automatic. Only the display name is required. Customer metadata remains separate from website draft/configuration data; changing it must not silently alter historical drafts. |
| D-35 | Project history and reminders | Agreed | Each project has a chronological history for dated calls, emails, meetings, agreements, appointments, tasks, and other notes. Entries can capture date/time, type, participants, subject, summary, agreements, follow-up date, and status. The history is separate from website draft history. Upcoming appointments and due tasks appear on the Zentrale dashboard; reminder delivery details remain open. |
| D-36 | Calendar and reminder integration scope | Agreed | The Zentrale must remain product- and platform-independent. The user's current external calendar is Apple Calendar/iCloud, but the Zentrale must not depend on Apple-specific software or a continuously available Apple device. Manual calendar and reminder maintenance outside the Zentrale is acceptable for the initial version. A simple, reliable, standards-based calendar exchange/synchronization may be considered later only if it adds little complexity and works across providers. Native Apple Reminders integration, EventKit bridges, and provider-specific task synchronization are not required and must not be built merely to achieve integration. |
| D-37 | Project History as the operational record | Agreed | Project History is a core Zentrale feature and the primary internal record of what was discussed, agreed, with whom, and when. Calls, emails, meetings, agreements, appointments, follow-ups, tasks, and notes are recorded per project. External calendar/reminder applications may be maintained manually; their synchronization is optional and must not complicate or block the Project History workflow. |
| D-38 | Project status model and lifecycle rules | Agreed | Use the seven agreed owner-facing project statuses: **Neuer Kontakt**, **Erstkontakt**, **Angebot / Abstimmung**, **Beauftragt**, **In Umsetzung**, **Abgeschlossen**, and **Verloren / Abgebrochen**. These statuses are coupled to the standard customer workflow; the active workflow phase determines the displayed project status according to the agreed phase mapping. Normal progression updates the status automatically when the relevant phase-completion conditions are met. The owner may override or correct the workflow/status when necessary, with the change recorded in Project History. Follow-up dates/tasks are part of the same operational workflow and appear when due on the dashboard. Archiving remains a separate action, not a status. Website draft/publication state remains distinct from the customer workflow.
| D-39 | Project duplication behavior | Agreed | Duplicating a project creates a fully independent project with a new immutable UUID and fresh timestamps. Copy the display name with the suffix “(Kopie)” (editable), selected template, package, current website draft/configuration, and project-associated media (as separate project-owned copies). Do not copy customer/contact metadata or internal customer notes, Project History, or the source project's status. The duplicate starts in **Neuer Kontakt**. The source project remains unchanged. |
| D-40 | Project deletion and recovery window | Agreed | A project must be archived before it can be deleted. Archived projects remain accessible. Deleting an archived project moves it to a dedicated trash area for 30 days; during this period it can be restored, returning to the archived state. After 30 days it is permanently deleted automatically, including project metadata, drafts/configuration, project-owned media, and Project History. Require an explicit confirmation that identifies the project by name before moving it to trash. |
| D-41 | Undo and reversal approach | Agreed | Provide a simple undo capability for ordinary, reversible project changes (for example, edits to project name, customer metadata, or status). Do not build a complex universal undo system. Larger or destructive actions use dedicated recovery/reversal mechanisms instead, such as the 30-day trash and restore flow for deleted projects. Preserve Project History/auditability: reversing a recorded status change must not silently erase the original history entry; record the reversal as a new event. Exact undo scope, duration, and UI behavior are implementation details to be specified before implementation. |
| D-31 | GDesign Zentrale product shell | Agreed | Design the application from the outset as an overarching private GDesign Zentrale with its own start/dashboard and navigation. The website configurator is the first module within it; retain its agreed functionality and evolve its architecture into the shared platform rather than restarting it. Other capabilities remain separate modules with clear boundaries and are not automatically part of the configurator MVP. |
| D-32 | Zentrale module boundaries | Agreed | Keep lead research as a separate future module of the Zentrale, not embedded in the website configurator. The configurator remains the first delivery priority. Current parallel activity is limited to internal/manual lead research and acquisition preparation; an automated lead-research module and CRM/customer management require later specifications. No outbound contact is authorized by this decision. |

| D-46 | Minimal initial customer/contact creation | Agreed | Allow a new customer/prospect project to be created with only the company/customer name (the required project display name). All other customer/contact fields, including contact person, email, phone, website/domain, industry, contact source, and internal notes, are optional at creation and can be added progressively as information becomes available. Do not block creation because research has identified a prospect but contact details are not yet known. The initial save completes only the data-entry checkpoint; it must not imply that first contact or any other external action has occurred. |

| D-47 | Unified entry points for new customer projects | Agreed | Support both manual creation of a customer/prospect project and future creation/import from the separate lead-research module. Both entry paths must create the same project type, use the same required minimum data (customer/company display name), and enter the same standard guided customer workflow at the initial contact-capture phase. Additional customer/contact data can be completed progressively. Automated lead research and import are future Zentrale capabilities, not part of the configurator MVP; no outbound contact is authorized. |
| D-48 | Automatic first-contact follow-up task | Agreed | When a new customer/prospect project is created, automatically create an open task to perform the first-contact outreach and assign it a due date. The initial default is two working days after project creation, but the owner must be able to change the due date. Completing the task is a deliberate owner action and means that actual first contact has taken place; creating the project or saving customer data must never complete it automatically. The task is part of the project's workflow and Project History and appears in the Zentrale dashboard when due. The default interval and related task-generation behavior must be configurable in Zentrale settings rather than hardcoded. |
| D-49 | Configurable business rules and defaults | Agreed | As a general product principle, values and workflow behaviors that may reasonably differ with the owner's working practice must be configurable through the GDesign Zentrale settings instead of being fixed in application code. Examples include default follow-up intervals, task-generation rules, and other workflow timing/defaults. Keep sensible initial defaults, validate configuration, and provide clear descriptions. Do not expose technical/security-critical invariants or unsafe limits as unrestricted settings; those remain governed by explicit system policy. During specification, identify such configurable values and settings requirements proactively rather than treating this as an afterthought. |
| D-50 | First-contact completion and workflow progression | Agreed | When the owner marks the automatically created first-contact task as completed, record that the actual first contact has taken place, complete the corresponding workflow checkpoint, and make the next applicable workflow step available. Do not infer or automatically record the outcome of the contact (for example, customer interest, rejection, or an order); those require explicit owner input or a separate recorded event. Advance the customer workflow and its status only according to the defined phase/checkpoint rules, without treating task completion as proof that unrelated steps are complete. Record the task completion and resulting checkpoint transition in Project History. |
| D-51 | Flexible structured customer-needs questionnaire | Agreed | After the first-contact checkpoint, provide a structured customer-needs questionnaire in the configurator covering eight areas: website goals, products/services, target audience, desired website content, existing materials (such as text, images, logo, or current website), special requirements/design or functionality wishes, budget/package preference, and desired timeframe. The owner completes and updates it flexibly during or after a phone call, email exchange, or in-person conversation; it is not a customer-facing form and does not require the customer to answer every field in one sitting. Record the interaction channel and update time where appropriate. Distinguish complete information from information still open and from information deliberately marked as provisional or not relevant. |
| D-52 | Missing-information email draft and manual send recording | Agreed | From the questionnaire, provide an action to generate an editable, copy-ready email draft from a centrally managed template, asking only about questionnaire areas that are still missing or explicitly marked open. Exclude areas already completed; do not include provisional or not-relevant areas unless the owner explicitly reopens them. The configurator must not connect to an email provider or send email. The owner copies the draft into their own email application, reviews it, and sends it manually. Only after sending, the owner may mark the email as sent in the Zentrale; that explicit action creates a Project History entry with the sent status and relevant date/time and links it to the generated/requested information where practical. Draft generation alone must not create a sent-email history event. |
| D-53 | Single EML import folder and owner-confirmed email filing | Agreed | Use `.eml` files as the canonical email archive/import format instead of PDF. Provide one monitored `E-Mail-Import` folder on storage accessible to the Zentrale; the owner saves both received and actually-sent `.eml` files there. The application detects new files, safely parses their message metadata, and creates a pending review item; it must not automatically add an email to Project History or mark it as sent/received solely because a file appeared. Show an in-app notification/count for pending imports. Suggest the message direction from the configured owner email addresses and available sender/recipient headers, but treat the result as advisory and allow the owner to confirm or correct it. The owner also reviews the suggested project and email-thread assignment, then explicitly accepts the import. Only acceptance creates the email record and corresponding Project History entry. After successful archival and database association have both been verified, move the original `.eml` out of the import folder into the central archive without modifying its contents. |
| D-54 | Suggested email-thread and project matching | Agreed | For each newly detected `.eml`, suggest a project and an existing email thread where possible, using available message headers and metadata such as `Message-ID`, `In-Reply-To`, `References`, sender/recipient addresses, and normalized subject. Matching is advisory only: never silently file, merge, or associate messages. The owner must confirm or change the project and thread, or create a new thread, before acceptance. A subject match alone is insufficient for automatic assignment. Detect duplicate imports using stable message identifiers and/or file fingerprints and present duplicates for safe handling without creating duplicate history entries. |
| D-55 | Central EML archive and safe import boundary | Agreed | Store `.eml` originals in project-independent import/archive storage on the configurator's local SSD; store database metadata and project/thread references in SQLite. Use one monitored `E-Mail-Import` folder, accessible from the owner's Windows computer over the trusted LAN (for example, as a restricted network share); do not assume the Pi can watch arbitrary folders on the Windows computer. After explicit owner acceptance, move the original `.eml` into the central archive, organized by received/sent message date (year/month); keep project and thread associations in SQLite rather than creating project-specific file copies. Do not remove the source file from the import folder until the archived file and database association have both been successfully committed and verified. Make the operation recoverable after interruption and prevent duplicate history entries on rescans. Import must handle incomplete file copies, repeated scans, malformed or oversized files, unsafe filenames, and duplicate messages safely. Treat email bodies and attachments as untrusted content: do not execute active content, automatically open attachments, or follow embedded instructions. Define attachment handling, size limits, retention, and SMB/share implementation details in the relevant operational specification before implementation. |
| D-56 | Manual task completion, communication-channel recording, and assisted task matching | Agreed | The owner must always be able to complete a task manually, regardless of whether an email draft was generated or an email was later imported. For tasks that represent contacting a customer/prospect, completing the task requires recording the communication channel used. Provide a manual channel selection at completion (at minimum: email, phone, in person, and other, with an optional note/details field). When an imported `.eml` is accepted, the system may use the task context and available email metadata—especially the project, configured recipient/sender addresses, and the recipient and subject prefilled in an email draft—to suggest a likely matching contact task and propose **email** as its communication channel. Present this as a reviewable completion suggestion; do not silently complete the task. The owner confirms or rejects the suggestion and may correct the task/channel association. If the owner contacted the customer by phone or in person despite an email draft having been created, manual completion with the actual channel must remain straightforward. Task completion, selected channel, linked communication record (if any), date/time, and any owner-entered note are recorded in Project History. Distinguish that contact took place from whether a broader task objective (for example, agreeing an offer) was achieved; an email alone must not imply the latter. The system may assist with matching and preparation, but the owner retains final control over task completion. |
| D-57 | Reusable document and communication references throughout the Zentrale | Agreed | Documents, imported emails, and other relevant records must be referenceable from the places where they are useful—not only from Project History. When an imported `.eml` is accepted and linked to a task, show a direct reference to that email on the task as well as in the relevant Project History entry. Provide a consistent internal reference/link mechanism for records such as emails, documents, and other stored files so the owner can open the referenced item from a task, history entry, or other relevant system context. References should point to the centrally stored original/record rather than create unnecessary duplicate file copies. Keep the underlying record independently addressable and preserve its project/task/history relationships; define access, preview/download behavior, metadata, unavailable/deleted-source handling, and retention rules in the detailed UX/data-model specification. |
| D-58 | Defer final task taxonomy until workflow specification is complete | Agreed | Do not finalize the complete set of task types, categories, or task-specific rules yet. During the remaining specification work, collect task requirements as they arise from each workflow, checkpoint, communication, and module. Once the full set of workflows has been specified, consolidate the collected requirements into one extensible task model and define task types, required fields, completion rules, communication-channel requirements, automation, status behavior, and relationships. Keep O-42 open for this consolidated decision; do not let the deferral block specification of individual workflows. |
| D-59 | Mixed structured and free-text customer-needs questionnaire fields | Agreed | Use a combination of structured fields and flexible free-text inputs across the eight customer-needs questionnaire areas (D-51). Use structured inputs where information is naturally standardized or benefits from consistent comparison/processing, such as budget, timeframe, and contact details. Use flexible free-text fields for contextual topics such as website goals, design preferences, products/services, target audience, desired content, existing materials, and special requirements. Do not force every area into rigid predefined choices; add structured fields only where they provide a clear practical benefit. This mixed model should support flexible conversation-based data entry and reliable generation of follow-up email drafts for missing information. |
| D-60 | Per-area questionnaire completion states | Agreed | Each of the eight customer-needs questionnaire areas (D-51) has its own completion state: **Complete**, **Open**, **Provisional**, or **Not relevant**. The state is maintained independently for each area so the owner can capture information progressively during or after a customer conversation. The system may suggest a state based on entered information, but the owner can review and change it; it must not prematurely treat incomplete or provisional information as complete. These states govern which areas are included in generated follow-up email drafts according to D-52: ask only about areas marked Open, excluding Complete, Provisional, and Not relevant unless the owner explicitly reopens them. |
| D-61 | Customer-needs questionnaire checkpoint completion | Agreed | The questionnaire is **eligible for completion** only when all eight areas are individually marked either **Complete** or **Not relevant**. Any area marked **Open** or **Provisional** keeps it ineligible. The owner must deliberately mark an area Not relevant; the system must not infer irrelevance from an empty field. Once all eight areas meet the condition, the system may indicate that the checkpoint is ready and suggest proceeding, but it must **not** complete the checkpoint or advance the workflow automatically. The owner must explicitly activate a clear **Continue / Weiter** action to confirm completion. Only that deliberate confirmation completes the checkpoint and makes the next applicable workflow step available. Exceptional skips or bypasses remain subject to the existing auditable workflow exception rules (D-45). |
| D-62 | Website-goals questionnaire area | Agreed | The **Website goals** area uses four concise prompts: (1) **What should the website primarily achieve?** — multi-select options: acquire new customers, generate enquiries/contact, present products or services, build trust/professionalism, inform existing customers, attract applicants, enable online sales, and other; (2) **What is the most important goal?** — select one primary priority or describe it freely; (3) **Are there further wishes or concrete expectations?** — free-text field for individual goals, ideas, and special expectations; (4) **How would the customer recognize that the website is successful?** — free-text field for observable outcomes such as more enquiries, better visibility, or a more professional presence. Keep the area concise and flexible; do not add fields that do not materially support planning. The area retains the independent completion state and owner review rules from D-60. |
| D-63 | Products and services questionnaire area | Agreed | The **Products and services** area uses four flexible free-text prompts: (1) **What does the business offer?**; (2) **Which products or services are particularly important?**; (3) **Are there distinctive features, benefits, or unique selling points?**; and (4) **Which offers should be highlighted on the website?** Keep the inputs flexible enough for different industries and business models; do not impose unnecessary predefined categories. The area retains the independent completion state and owner review rules from D-60. |
| D-64 | Target audience questionnaire area | Agreed | The **Target audience** area uses four prompts: (1) **Who should the business primarily reach?** — free text; (2) **Are there specific customer groups or industries?** — free text; (3) **Where are the desired customers located?** — multi-select: local, regional, nationwide (Germany), and international; and (4) **Are there particular characteristics or needs of the target audience that the website should consider?** — free text. The geographic options may be combined. Keep the area flexible for different business models and retain the independent completion state and owner review rules from D-60. |
| D-65 | Desired website content questionnaire area | Agreed | The **Desired content** area uses four prompts: (1) **What content should appear on the website?** — free text, with examples such as company introduction, services, team, and references; (2) **Which pages or sections are needed?** — free text, with examples such as home, about, services, and contact; (3) **Is there information that must be included?** — free text; and (4) **Which contact and interaction options should be offered?** — multi-select: contact form, phone, email, WhatsApp, booking/appointment request, social-media links, and other. Capture requirements from the customer's perspective; technical feasibility and package availability are checked later in the configurator and must not be implied by these selections. Retain the independent completion state and owner review rules from D-60. |
| D-66 | Existing materials questionnaire area | Agreed | The **Existing materials** area uses four prompts: (1) **Which materials are already available?** — multi-select: logo, images/photos, texts/descriptions, videos, corporate design/brand guidelines, existing website, brochures/other documents, and other; (2) **Where can these materials be found?** — free text, e.g. local files, cloud storage, or an existing website; (3) **Which materials should be reused for the new website?** — free text; and (4) **Are important materials still missing and need to be created or obtained?** — free text. Record a review/sighting state for each relevant material or material group so it is clear whether it still needs to be inspected or has been reviewed. This is a material-review state, separate from the questionnaire area's completion state under D-60. Retain the independent completion state and owner review rules from D-60. |
| D-67 | Budget and package preference questionnaire area | Agreed | The **Budget and package preference** area uses four prompts: (1) **Has the customer already defined a budget?** — structured choice: specific budget, approximate budget, or no current estimate; (2) **What budget is planned?** — optional structured amount input; (3) **Which package interests the customer?** — Starter, Business, Profi / Growth, or undecided; and (4) **Are there particular expectations regarding price, scope, or ongoing costs?** — free text. Record the customer's stated preference only; it is not a binding package selection or approval. The configurator may later compare actual requirements with package capabilities and explain a suitable option, but must not silently convert the preference into a final decision. Retain the independent completion state and owner review rules from D-60. |
| D-68 | Separate project design and color configuration | Agreed | Do not overload the customer-needs questionnaire with final design configuration. Capture initial design wishes and references in the **Special requirements** questionnaire area, but provide a separate later workflow step in which the owner discusses and records the concrete project design. This includes a structured, editable color palette with semantic roles such as primary, secondary, accent, background, and text colors. Store the selected values as project-specific configuration and pass them to the selected website template through its supported configuration contract so the template applies them consistently. The palette may be agreed during the customer conversation or later; it must remain editable. Validate color values and check relevant text/background contrast and readability. Exact color roles and template mappings must be reconciled with each template's actual schema rather than assumed to be identical across templates. |
| D-69 | Special requirements questionnaire area | Agreed | The **Special requirements** area uses four flexible prompts: (1) **Are there specific design wishes?** — free text for style, visual direction, preferences, or examples; (2) **Are any special functions required?** — free text for requested functionality; (3) **Are there technical or legal requirements?** — free text; and (4) **Are there websites the customer particularly likes?** — capture example URLs and what the customer likes about them. Keep this area open enough for unusual requirements. Initial color/design wishes may be noted here, but the concrete project color palette and final design choices belong to the separate design configuration workflow under D-68. Retain the independent completion state and owner review rules from D-60. |
| D-70 | Desired timeframe questionnaire area | Agreed | The **Desired timeframe** area uses four prompts: (1) **When should the website be ready?** — structured choice: as soon as possible, within one month, within two to three months, within three to six months, or no fixed deadline; (2) **Is there a specific preferred date?** — optional date input; (3) **Is there a particular occasion or event for which the website is needed?** — free text, e.g. a business opening, event, or seasonal start; and (4) **Are there timing constraints or dependencies?** — free text, e.g. holidays, delivery of materials, or internal approvals. Capture the customer's desired timeframe only; it is not a delivery commitment or confirmed project schedule. Actual planning and commitments are determined later based on the agreed scope and capacity. Retain the independent completion state and owner review rules from D-60. |

| D-71 | Manual generation of questionnaire follow-up email drafts | Agreed | The owner explicitly initiates generation of a follow-up email draft using a dedicated button in the project workflow. The system must not generate or prepare drafts automatically merely because questionnaire areas remain open. On activation, generate an editable draft using the centrally managed template and the currently Open questionnaire areas only, applying the existing project/contact data where available. Generation does not send the email and does not create a Project History record that implies it was sent. The owner remains responsible for reviewing, editing, copying, and sending the message manually; the sent-event workflow is specified separately. |

| D-72 | In-project email draft editing and copying | Agreed | After the owner generates a follow-up email draft, the Zentrale displays it directly within the relevant project. The in-project editor presents recipient, subject, and message body as separate editable fields. The owner can review and modify the complete draft and copy it for manual use in their own email application. The Zentrale does not send the email or imply that it has been sent; recording the actual send remains a separate explicit owner action. |### 15.2 Remaining specification work — ordered by dependency and risk

| D-73 | Recording sent follow-up emails via manual confirmation or EML recognition | Agreed | The owner can record a sent follow-up email manually using **Mark as sent** in the project. In addition, the existing single monitored `E-Mail-Import` folder (D-53 and D-55) is used for both incoming and outgoing `.eml` files; there are no separate `Eingang` and `Ausgang` folders. The import workflow must recognize outgoing email files placed in this same shared folder and may suggest that an imported message corresponds to a generated follow-up draft and its project/task. The suggestion must be reviewed by the owner; accepting it records the sent communication in Project History and can complete the corresponding contact task/checkpoint according to the existing task rules. EML recognition must not silently mark an email as sent, complete a task, or advance a workflow. The owner can reject or correct the suggested association. Both pathways must avoid duplicate sent records when the same communication is confirmed manually and later imported as an `.eml`; use available message identifiers and duplicate detection, with owner review if a match is uncertain. Preserve the original `.eml` and import/recovery rules already agreed for the EML workflow. |
Priorities: **P0 = must resolve before implementation begins**; **P1 = must resolve before feature implementation is considered complete / before production data**; **P2 = later MVP hardening or explicitly bounded follow-up**. The order below is the recommended discussion sequence, not a claim that every item blocks the first prototype.

| Order | ID | Topic | Priority | Status | Required outcome |
|---:|---|---|---|---|---|
| 1 | O-01 | Product scope and MVP user journey | P0 | Partly specified | Final screen-by-screen workflow and navigation for the GDesign Zentrale shell and first configurator module. Agreed: post-login landing is the Zentrale dashboard (D-43); it surfaces cross-project information, upcoming appointments, due tasks/follow-ups, and system/backup warnings. Persistent navigation provides dashboard, website project overview, selected-project configurator, and settings. The project overview supports create/open/switch/resume. The dashboard includes a status-based project overview and actionable project items (D-44). Exact screen layouts and remaining step-by-step interaction details are still to be specified. Project identity and lifecycle decisions are recorded under O-02. |
| 2 | O-02 | Project identity and lifecycle | P0 | Partly specified | Agreed: immutable UUID identity, editable non-unique display name, project metadata, chronological project history, seven project statuses coupled to a guided customer workflow (D-38, D-45), independent duplication, archive/trash deletion with a 30-day recovery window, and a simple undo/reversal approach. Exact undo scope, duration, and UI behavior remain implementation details. |
| 3 | O-03 | Template/package capability model | P0 | Partly specified | Define package capability matrix and how unavailable/incompatible fields behave across templates; all combinations must be representable. |
| 4 | O-04 | Template A schema and field mapping | P0 | Verification | Inspect real schema/runtime contract; map every field, required/optional state, default, conditional dependency, and unsupported field. |
| 5 | O-05 | Form UX and conditional logic | P0 | Open | Field grouping/order, help text, defaults, required indicators, conditional visibility, repeatable groups, character limits, and input widgets. |
| 6 | O-06 | Validation behavior | P0 | Partly specified | Define client/server validation responsibilities, timing, error placement, cross-field rules, normalization, and export-blocking errors. |
| 7 | O-07 | Localization and content completeness | P0 | Partly specified | Define DE/EN fallback, missing translation behavior, language switching with unsaved edits, and localization of validation/preview/export. |
| 8 | O-08 | Draft and version lifecycle | P0 | Partly specified | Define draft statuses, manual save semantics, version naming/retention, restore confirmation, conflict handling, and behavior after crash/restart. |
| 9 | O-09 | Media lifecycle and UX | P0 | Partly specified | Define upload progress, replacement, removal, alt text, captions, focal point/crop, ordering, duplicate detection, and cleanup of unreferenced files. |
| 10 | O-10 | Preview behavior | P0 | Partly specified | Define live-update timing, preview errors, viewport presets, language switching, navigation between page sections, and isolation/expiry of preview access. |
| 11 | O-11 | Export package contract | P0 | Partly specified | Define exact directory/file structure, naming, manifest, config serialization, asset variants, validation report, reproducibility, and overwrite behavior. |
| 12 | O-12 | Export approval and audit | P0 | Partly specified | Define explicit confirmation, selected-draft identity, approval scope, audit fields, export history, and handling of partial/failed exports. |
| 13 | O-13 | Security-sensitive re-authentication | P0 | Open | Decide whether password/TOTP re-entry is required for recovery-code display/regeneration, authenticator changes, destructive actions, backup-key operations, and restore. |
| 14 | O-14 | Authorization and CSRF/session details | P0 | Partly specified | Define session rotation, cookie lifetime/flags, CSRF token strategy, origin checks, logout/revocation, and server-side authorization test cases. |
| 15 | O-15 | TOTP enrollment and time handling details | P0 | Partly specified | Specify secret protection, QR handling, clock source/health, NTP failure state, warning placement, and behavior when drift exceeds ±30 seconds. |
| 16 | O-16 | Password/recovery/TOTP throttling details | P0 | Partly specified | Define counter persistence, lockout UI, retry messaging, reset semantics, recovery-code throttling interaction, and operational recovery from accidental lockout. |
| 17 | O-17 | HTTPS CA lifecycle | P0 | Partly specified | Define CA creation/storage/backup, server certificate issuance/renewal, client trust installation, revocation/replacement, and recovery after CA loss. |
| 18 | O-18 | LAN/WireGuard firewall and DNS | P0 | Partly specified | Define allowed interfaces/subnets, firewall ownership, local hostname/IP strategy, VPN access checks, and proof that no public exposure exists. |
| 19 | O-19 | Database model and integrity | P0 | Partly specified | Define entities/relations, constraints, transactions, SQLite journal mode, integrity checks, migration strategy, and concurrency assumptions. |
| 20 | O-20 | Media storage internals | P0 | Partly specified | Define path layout, draft/project association, atomic upload/replace/delete, orphan cleanup, storage quotas, and behavior on disk-full or interrupted writes. |
| 21 | O-21 | Backup implementation details | P0 | Partly specified | Select encryption/archive tooling, consistency/snapshot method, naming/manifest, verification/checksum, retention pruning, and failure handling. |
| 22 | O-22 | Backup status and restore runbook | P0 | Partly specified | Define overdue threshold, persistent warning behavior, backup destination loss handling, restore sequence, evidence log, and RPO/RTO measurement. |
| 23 | O-23 | Installation and service operation | P0 | Open | Select supported OS baseline, Python/runtime versions, service manager, least-privilege service account, startup/restart policy, and filesystem permissions. |
| 24 | O-24 | Updates, rollback, and maintenance | P0 | Open | Define reviewed release installation, backup-before-update, database migrations, rollback, maintenance window, and recovery from failed update. |
| 25 | O-25 | Configuration and secrets | P0 | Partly specified | Define environment/config file location and permissions, secret generation/rotation, no-secrets-in-Git policy, and recovery of required secrets. |
| 26 | O-26 | Logging, audit, and diagnostics | P1 | Partly specified | Define events retained, log location/rotation, timestamps, redaction, audit integrity, diagnostic export, and retention. Never log passwords, TOTP values, recovery codes, or customer secrets. |
| 27 | O-27 | Privacy, retention, and deletion | P1 | Open | Define stored customer data categories, retention, project deletion, media cleanup, backup expiry, and how deletion propagates to retained backups. |
| 28 | O-28 | Error states and resilience | P1 | Open | Define user-visible behavior for database unavailable, SSD disconnect/full, network loss, process restart, corrupted image, failed export, and interrupted save. |
| 29 | O-29 | Accessibility and responsive interaction | P1 | Partly specified | Define keyboard-only flows, focus management, screen-reader labels/errors, contrast, reduced motion, and supported viewport/browser matrix. |
| 30 | O-30 | Performance and resource budgets | P1 | Verification | Define acceptable startup, form response, auto-save, preview, image processing, export, backup, and memory/disk/CPU targets; measure on Zero W and Pi 5. |
| 31 | O-31 | Browser/device support | P1 | Open | Define supported browsers and minimum versions on desktop/mobile, certificate trust steps, and whether tablet is in MVP acceptance. |
| 32 | O-32 | Testing strategy and test data | P1 | Partly specified | Define unit/integration/security/functional tests, synthetic fixtures, schema contract tests, backup/restore tests, and manual acceptance matrix. |
| 33 | O-33 | Pi Zero W feasibility gate | P1 | Verification | Test boot, Flask/SQLite, TLS, authentication, persistence, media processing, preview, export, backup, thermal/power/storage behavior; document pass/fail and limitations. |
| 34 | O-34 | Pi 5 production acceptance | P1 | Verification | After separate purchase approval, verify supported OS, SSD reliability, network/VPN/TLS, performance, backup/restore, and sustained operation. |
| 35 | O-35 | Installation and owner handover | P1 | Open | Define first-run setup, owner account provisioning, recovery-code custody, client CA installation, operational instructions, and emergency procedures. |
| 36 | O-36 | MVP boundary and future publishing interface | P2 | Partly specified | Define stable export interface and explicit non-goals; do not specify or implement repository/Netlify publishing in this MVP. |
| 37 | O-37 | Future Zentrale modules and integrations | Deferred | Deferred | Define separate module specifications for automated lead research, CRM/customer management, customer operations, and integrations after the configurator priority. Keep clear module/data boundaries; do not implement these capabilities in the configurator MVP. No outbound contact without separate explicit owner approval. |
| 38 | O-38 | Optional calendar exchange/synchronization | Deferred | Deferred | Calendar appointments and reminders may initially be maintained manually in the user's external calendar/reminder applications. The Zentrale's Project History is the authoritative internal record of conversations, agreements, appointments, and follow-ups. Do not build an Apple-specific companion app, EventKit bridge, native Reminders integration, or provider-specific synchronization for the MVP. Revisit only if a simple, reliable, product-independent standard (for example, basic iCalendar/ICS exchange or a broadly supported calendar protocol) can be implemented with low operational complexity and without requiring a permanently available third-party device. Any future integration must define its supported direction and conflict behavior before implementation. |
| 39 | O-39 | Zentrale settings and configurable workflow rules | P0 | Open | Define the settings information architecture and identify which business defaults and workflow behaviors are owner-configurable (including first-contact task generation and its default due-date interval). Distinguish editable business preferences from security-critical/system invariants; define validation, defaults, and effects on existing projects/tasks versus newly created ones. Apply the configurability principle from D-49 throughout the remaining specification. |
| 40 | O-40 | Customer-needs questionnaire and email-draft UX | P0 | Partly specified | The questionnaire uses a mixed field model (D-59) and independent per-area states (D-60). The checkpoint becomes eligible when every area is Complete or Not relevant; Open or Provisional areas prevent eligibility, and irrelevance must be explicitly selected by the owner. The system may suggest proceeding, but checkpoint completion and workflow advancement require an explicit owner action (D-61). Follow-up drafts ask only about Open areas (D-52). The Website goals area (D-62), Products and services area (D-63), Target audience area (D-64), Desired content area (D-65), Existing materials area (D-66), and Budget and package preference area (D-67) are specified. All eight questionnaire areas are now specified (D-62 through D-70). Remaining O-40 work concerns field-level help text where needed, questionnaire checkpoint interaction details, generated email-draft preview/edit/copy/manual sent confirmation and EML-assisted recognition workflow (D-73; owner-initiated generation per D-71; in-project editing and copying per D-72), and the Project History fields for sent-email records. Also define how the generated email draft is previewed, edited, copied, and marked as manually sent, and define the Project History fields for the sent-email record. Keep email generation separate from email delivery; no email-provider integration or automatic sending is in scope. Central email-template management and configurable template content belong in the Zentrale settings model (O-39). The separate design/color configuration workflow is recorded under D-68 and is not an additional questionnaire area. |
| 41 | O-41 | EML import, matching review, and archive lifecycle | P0 | Open | Specify the Windows-to-Zentrale access mechanism and permissions for one monitored `E-Mail-Import` folder, scan/retry strategy and stable-file detection, configured owner email addresses and advisory direction detection, parsing/validation and size limits, duplicate handling, pending-review UI/notifications, project/thread suggestions, task matching suggestions using email-draft metadata (including recipient and subject), proposed communication channel, explicit owner confirmation, safe post-acceptance move into a central date-organized archive, attachment handling, retention/deletion behavior, and recovery from interrupted imports. Verify the selected local network-share approach on the supported Windows client and Raspberry Pi target. No automatic project filing or email sending is permitted. |
| 42 | O-42 | Consolidated task model, completion UX, and communication channels | P0 | Open | Defer the final task taxonomy until all relevant workflows have been specified (D-58). In the meantime, collect task requirements from each workflow and specify local task behavior where needed without prematurely fixing the complete task-type list. At the end, consolidate task types and rules into one extensible model: manual completion for every task; required communication-channel selection for contact tasks; channel options and optional details; accepted EML import task-match and email-channel suggestions with owner confirmation/rejection/correction; multiple messages or communications per task; Project History audit fields; and the distinction between contact occurrence and achieving a broader business objective. |
| 43 | O-43 | Reusable document and communication references | P0 | Open | Define the common reference model and UX for linking emails, documents, and other stored records from tasks, Project History, and other relevant Zentrale views. Specify stable internal identifiers/links, central storage versus references, open/preview/download behavior, displayed metadata, access control, multiple references, missing or deleted sources, retention/deletion propagation, and backup/restore integrity. Ensure an accepted EML linked to a task is visibly accessible from that task and its related history entry without creating duplicate originals. |

### 15.3 Recommended specification sequence

1. **Product and data contract:** O-01 through O-08. Resolve what a project is, how the user moves through it, and how content is represented and saved.
2. **Media, preview, and export:** O-09 through O-12. Resolve the complete draft-to-export journey without publishing.
3. **Security and private access:** O-13 through O-18. Resolve privileged actions, authentication edge cases, CA lifecycle, and network boundary.
4. **Persistence and operations:** O-19 through O-25. Resolve database/media integrity, backups, installation, updates, and secrets.
5. **Quality and acceptance:** O-26 through O-35. Resolve diagnostics, privacy, failure behavior, accessibility, performance, supported clients, testing, hardware gates, and handover.
6. **Boundaries:** O-36 and O-37. Record the future interface and deferred work without expanding the MVP.

### 15.4 Specification completion gate

The specification is ready for implementation planning only when:
- Every P0 item is either **Agreed** or explicitly marked **Not applicable** with an owner-approved rationale.
- The existing Template A schema and runtime behavior have been inspected and mapped.
- All P1 items have a defined acceptance method; hardware verification may remain pending, but its test plan and pass/fail thresholds must be specified.
- No unresolved item silently changes the agreed privacy, security, backup, hosting, or publishing boundaries.
- The owner has reviewed and explicitly accepted the consolidated specification.
- Implementation authorization remains a separate decision; approval of this document does not authorize hardware purchase, production deployment, or public publishing.


**O-02 status decision (owner-approved 2026-12-27):** The seven project statuses and five complementary lifecycle rules are recorded as D-38 above.

**O-02 duplication decision (owner-approved 2026-12-27):** Project duplication creates an independent project with a new immutable UUID and fresh timestamps. Copy the editable display name with “(Kopie)”, template, package, current website draft/configuration, and project-associated media as separate project-owned copies. Do not copy customer/contact metadata, internal customer notes, Project History, or source status; the duplicate starts in **Neuer Kontakt**. The source remains unchanged. Recorded as D-39 above. Permanent deletion is agreed under D-40: only archived projects can be deleted; deletion moves the project to trash for 30 days, during which it can be restored to the archived state. After 30 days, project metadata, drafts/configuration, project-owned media, and Project History are permanently deleted automatically. A project-name confirmation is required before moving it to trash. The undo approach is agreed under D-41: simple undo for ordinary reversible changes, dedicated recovery/reversal mechanisms for larger or destructive actions, and no complex universal undo system. Preserve Project History; a reversed status change is recorded as a new event rather than erasing the original. Exact undo scope, duration, and UI behavior remain implementation details to specify before implementation.
