# Configurator Discovery & Raspberry Pi Test Plan

**Status:** Discovery record updated with the user's hosting decision; detailed implementation requirements are in [configurator-specification.md](./configurator-specification.md).  
**Updated:** 2026-12-27  
**Related roadmap:** [docs/roadmap.md](./roadmap.md)  
**Repository workflow:** [docs/WORKFLOW.md](./WORKFLOW.md)

## 1. Purpose and delivery boundary

The first priority is a private internal **GDesign Zentrale**: an overarching application with its own start/dashboard and navigation. The website configurator is its first module and supports the repeatable preparation of customer website configurations. The Zentrale is separate from the public agency website and must not expose an unauthenticated administration route.

The initial delivery focuses on the configurator foundation and the complete workflow for Master Template A. The architecture must allow Templates B and C to be added without creating a separate configurator or package-specific template forks.

The GDesign Zentrale is a separate private product from the public agency website. Its implementation, hosting, data, credentials, and access controls must remain isolated from the public website and shared client-neutral templates. Internally, the Zentrale provides the common application shell; functional areas such as the configurator, lead research, and later CRM/customer management remain separate modules with explicit responsibilities and data boundaries.

## 2. Decisions already recorded

### Product and scope

- The GDesign Zentrale is conceived from the outset as the overarching private application with its own start/dashboard and navigation; the website configurator is the first module.
- The Zentrale is initially owner-only.
- Keep functional areas modular: website configurator, future lead research, and later CRM/customer management are distinct modules, not one blended feature set.
- Lead research is a separate future module for discovering and qualifying prospective businesses. It must not be embedded in the configurator. Any external outreach remains a separate action requiring explicit owner approval.
- Authentication and server-side authorization are required; a hidden URL is not access control.
- The first complete template workflow is Master Template A.
- Template selection and commercial package selection are independent.
- All three packages (Starter, Business, Profi / Growth) must ultimately be available with all three industry templates (A, B, C).
- The selected template defines the content structure. The selected package defines commercial capabilities.
- The MVP includes data entry, validation, draft saving/resuming, and live preview.
- The owner can create and maintain an unrestricted number of independent website projects, work on multiple projects in parallel, and switch between them from a central project overview.
- Agreed project metadata: required editable display name; optional customer/company, industry, contact person, email, phone, website/domain, and general internal notes; automatic creation/last-modified timestamps. Customer metadata is separate from website drafts.
- Each project has a chronological Project History for calls, emails, meetings, agreements, appointments, tasks, and notes. Entries are separate from website draft history. Upcoming appointments and due tasks appear on the Zentrale dashboard.
- Keep the Zentrale product- and platform-independent. Project History is the primary internal record of conversations, agreements, participants, appointments, and follow-ups. The user may maintain appointments and reminders manually in external applications (currently Apple Calendar/iCloud and Apple Reminders). No Apple-specific bridge or native Reminders integration is required. Optional, simple standards-based calendar exchange may be reconsidered later under deferred O-38 only if it is reliable and low-complexity.
- The project status model and five lifecycle rules are agreed. Project duplication is agreed under D-39. Deletion is agreed under D-40: only archived projects can be deleted; deletion moves them to a dedicated trash area for 30 days, during which they can be restored to the archived state. After 30 days, metadata, drafts/configuration, project-owned media, and Project History are permanently deleted automatically. Require confirmation identifying the project by name before moving it to trash. The undo approach is agreed under D-41: provide simple undo for ordinary reversible changes; use dedicated recovery/reversal mechanisms for larger or destructive actions (including the agreed 30-day trash); avoid a complex universal undo system. Preserve Project History by recording a reversed status change as a new event rather than erasing the original. Exact undo scope, duration, and UI behavior remain implementation details.
- Preview must support desktop/mobile and German/English.
- Saving a draft must never publish a website or imply permission to publish.
- The timed setup benchmark is performed once through the completed configurator workflow. Do not conduct a redundant manual benchmark beforehand.
- The configurator remains the first delivery priority inside the Zentrale. Lead research is a separate later module; the current parallel allowance remains limited to manual/internal lead research and acquisition preparation. A full automated lead-research module, CRM/customer management, bulk outreach, and automated project generation are not part of the configurator MVP or prerequisites for the agency website launch.

### Existing template contract

- Reuse the existing Template A `config.json`, JSON Schema, and runtime validation as the initial data contract.
- Do not create a parallel content model for Template A.
- Inspect the actual schema and runtime behavior before finalizing field mapping.
- Keep general interface translations separate from customer-specific localized content, following the template's existing conventions.
- Keep the master template client-neutral. Never store real customer data or secrets in this repository.

### Hosting and architecture — user decision recorded (2026-12-27)

The user selected **Option B: Raspberry Pi 5 as the long-term private application host**. The configurator will be reachable only from the trusted home LAN or through the existing FRITZ!Box WireGuard VPN. It must not be exposed directly to the public internet; no public port forwarding or public admin endpoint is permitted.

The existing Raspberry Pi Zero W is the first prototype/feasibility test target only. It is not the intended long-term host. The selected Raspberry Pi 5 hardware remains unpurchased; the user has explicitly withheld purchase authorization.

This decision supersedes the earlier target of hosting the configurator itself in a separate Netlify project. Netlify remains the target for the public agency website and customer websites. The later internal CRM/customer-operations dashboard remains a separate future scope and must not be conflated with this configurator.

The configurator source is intended for a separate private GitHub repository. The Pi hosts the server-side application and private data; authentication and authorization remain mandatory even over VPN. The agreed architecture baseline is local-first operation, Python 3 + Flask + SQLite, phased authentication (password-only during development/testing; mandatory password + TOTP before productive operation or real customer data), and HTTPS using a local certificate authority. These choices must still pass implementation and Zero W compatibility tests. Media is stored locally in project-scoped directories; initial formats are JPEG, PNG, and WebP, with SVG excluded from the MVP. Auto-save, manual save, and deliberate restorable versions are separate behaviors.

Require firewall restrictions, encrypted transport, secure sessions, server-side authorization, encrypted off-device backups, and a tested restore procedure before real customer data is stored. The home-hosted service is owner-operated and has no high-availability guarantee; outages of power, router, internet, or the Pi can make it unavailable.

Supabase remains an unapproved candidate only. Do not add a managed backend or extra infrastructure without a cost/security/operational comparison.
## 3. MVP user journey

1. Owner signs in to the private GDesign Zentrale.
2. Owner lands on the Zentrale start/dashboard and opens the Website Configurator module.
3. The configurator shows its central project overview, which lists existing website projects and offers creation of another project.
4. Owner opens an existing project or creates a new one; multiple projects can coexist and be edited independently. Each receives an automatically generated immutable UUID; its freely editable display name is not required to be unique.
5. Owner creates a new draft within the selected project and selects an industry/template.
6. Owner selects a commercial package independently from the template.
7. Owner enters business identity, contact details, branding, SEO, localized content, services/sections, media references, and supported calls to action as required by the selected template.
8. The configurator validates the data against the selected template's contract and displays actionable, localized errors.
9. Owner previews the draft in German and English and at desktop and mobile sizes.
10. Owner saves the draft and can resume editing later.
11. Owner reviews the generated configuration and preview.
12. Owner can explicitly export a draft as a local package containing its configuration and referenced media. Export does not publish or deploy.
13. Website publishing is a separate future workflow requiring a distinct explicit owner approval. For that future workflow, approved assets are copied into the customer repository and served by the customer website hosting (for example, Netlify), not by the configurator Pi.

The exact field inventory, conditional fields, required/optional rules, and package capability mapping remain subject to a schema inspection and a dedicated specification review.

## 4. Functional requirements for the first delivery

### Authentication and access
- Owner-only sign-in for the first version.
- Authorization enforced on every private data operation, not only in the UI.
- Secure server-side sessions, secure HttpOnly/SameSite cookies, CSRF protection, and sign-in rate limiting in every phase.
- Owner-approved lockout policy: after 5 failed password sign-in attempts within a rolling 15-minute window, block sign-in for 15 minutes; each further failure during lockout extends it by 15 minutes. Successful sign-in clears the failure counter. Protect recovery-code submissions with equivalent server-side brute-force throttling/lockout; browser restarts and new client sessions must not bypass counters. Use non-revealing error responses and never log secrets. In Phase 2, apply a separate server-side TOTP verification counter per owner account: 5 invalid TOTP submissions within a rolling 15-minute window trigger a 15-minute authentication lockout; each further invalid submission during lockout extends it by 15 minutes from the latest failure. A successful TOTP verification clears the TOTP failure counter. Browser restarts, new client sessions, and repeated password entry must not reset or bypass the counter. Do not disclose which authentication stage failed or log submitted TOTP values.
- Expire sessions after 30 minutes of inactivity and enforce a 12-hour absolute maximum lifetime, regardless of activity. After expiry, require password sign-in and, in the production/TOTP phase, a valid TOTP code.
- During development and testing, TOTP is disabled and the owner signs in with username/password only; keep access restricted to the trusted LAN/WireGuard VPN and do not use real customer data.
- Before productive operation or entry of real customer data (whichever comes first), require TOTP for every login and disable password-only access. Enroll via QR code and activate only after a valid first code; support Google Authenticator, Microsoft Authenticator, and Aegis. Generate one-time recovery codes and document secure owner-controlled storage. Account recovery is permitted only with an unused recovery code, whether the owner forgot the password or lost the authenticator; no password-only reset, administrator bypass, or alternative recovery channel is available. Each code is single-use and invalidated after successful use. After recovery, require a new password and, in Phase 2, TOTP re-enrollment with a successful first-code verification before restoring productive access. In Phase 1, TOTP remains disabled; recovery still requires an unused code and a new password. Generate 10 recovery codes per set. Each code consists of 12 cryptographically random characters and is single-use. Display a newly generated set only once; store only secure hashes server-side. After a successful recovery, allow the owner to generate a new set. Never log recovery codes or display a stored code again. For a planned authenticator change, require the current password and current valid TOTP; keep the old device active until the new device is enrolled and its first valid TOTP is verified. Then invalidate the old TOTP secret and all old recovery codes, and issue a new one-time-displayed set of 10 codes. For a lost or defective authenticator, require an unused recovery code and a new password, invalidate the old TOTP secret, revoke all sessions, enroll and verify the replacement authenticator before restoring productive access, and issue a new set of 10 recovery codes. Only one authenticator device may be active at a time.
- Initial password minimum: 4 characters, as explicitly accepted by the owner. No mandatory character-class composition or periodic password changes without a security reason; reject commonly used or known-compromised passwords. Store only Argon2id hashes with unique salts; never store or log plaintext passwords.
- The 4-character minimum is a consciously accepted but materially weaker initial policy. Keep sign-in rate limiting in all phases. Before using real customer data, explicitly review the minimum length with the owner; any increase (e.g. to 12 characters) requires a separate owner decision.
- Recovery-code-only account recovery: unused single-use code required for forgotten password or lost authenticator; then reset password and, in Phase 2, re-enroll and verify TOTP. No alternate reset/bypass channel.
- No public registration or customer portal in the MVP.

### Template and package selection
- Template choices are modeled independently from package choices.
- Template A is the first fully supported template.
- The data model leaves clear extension points for Templates B and C.
- Package capabilities are modeled centrally and independently of template-specific sections.
- `docs/architecture.md` is the canonical package definition. Keep package capability data, configurator wording, public DE/EN copy, and roadmap summaries aligned with its prices, inclusions, care allowances, and exclusions. Current monthly care allowances: Starter 15 minutes, Business 30 minutes, Profi / Growth 30 minutes.
- Profi / Growth includes one-time Google Business Profile review and optimization during setup (with customer access and authorization), Google Maps integration, and a direct Google review link or selected review tool. Ongoing profile administration, review monitoring/replies, recurring posts, active review campaigns, ongoing SEO campaigns, and ranking guarantees are excluded.
- Compose the selected template and package dynamically in one configurator; do not create nine separate implementations. Evaluate centrally defined package capabilities against the selected template and clearly indicate unavailable capabilities without inventing template fields. The template's own schema and validation contract remain authoritative.
- Business includes the meaningful Starter capabilities; Profi / Growth includes the meaningful Business capabilities, subject to the agreed package definitions in `docs/architecture.md`.

### Data entry and validation
- Map fields to the existing Template A configuration contract.
- Reuse its JSON Schema and runtime validation where appropriate.
- Keep customer-specific content localized in German and English.
- Keep general UI labels, validation messages, navigation, and accessibility text in the appropriate locale files.
- Validate user input on both client and server boundaries.
- Render user-provided text safely; do not inject it as executable HTML.
- Validate asset paths and CTA destinations according to the existing template security rules.

### Media upload and processing
- Accept JPEG, PNG, and WebP only; SVG is excluded from the MVP.
- Enforce server-side limits of 20 MB per file, 8,000 px maximum width and height, 100 media files per project, and 250 MB total media per project.
- Validate file contents and safely decode images; generate safe uniform filenames and prevent path traversal.
- Keep original uploads in private local project storage. Generate optimized website-ready variants and strip EXIF metadata, especially GPS/location data, from those variants.
- Before export, validate all referenced assets and include only referenced assets explicitly approved for export; omit unused media.
- Verify limits, processing, storage, and performance on the Zero W prototype and repeat relevant checks on the Pi 5. Use synthetic/test assets only on the Zero W.

### Draft persistence
- Store draft metadata/configuration in SQLite and media files in local project-scoped storage.
- Auto-save changed data after a short debounce (initial target: 1–2 seconds) and provide a separate manual Save action.
- Auto-save updates the current draft; historical versions are created only at deliberate save points/milestones, not for every keystroke.
- Allow prior versions to be inspected and restored.
- Preserve drafts between sessions and show saved/unsaved state and last-save time.
- Define retention, deletion, and backup behavior before production data use.

### Preview
- Preview the selected template using the same configuration contract as the real template.
- Support German and English.
- Support desktop and mobile viewport modes.
- Preview must not publish, deploy, or expose draft data publicly.
- Clearly distinguish preview from a live customer website.

### Export and publication boundary
- Provide a local **Export draft** action that packages only the selected draft configuration and referenced, approved assets.
- Export must not create/update repositories, trigger Netlify builds, change DNS, or publish content.
- Keep **Publish website** as a separate future workflow requiring distinct explicit owner approval immediately before execution.
- Future approved publication copies selected media into the customer repository (for example `assets/images/`) and uses relative paths in the configuration. Netlify serves the deployed website assets; the configurator Pi remains private.

### Audit and sensitive actions
- Keep privileged operations server-side.
- Do not include service-role keys, API tokens, passwords, or other secrets in frontend assets or Git.
- Any future publishing, repository creation, deployment, domain, DNS, customer communication, or deletion action requires a separate explicit confirmation and audit record.

## 5. Raspberry Pi test strategy

### Existing test device

The existing Raspberry Pi Zero W and microSD card will be used first to test whether a lightweight private prototype can run and be accessed. The Zero W is a constrained test device; results must not be used as a performance proxy for a Raspberry Pi 5.

Test objectives:
- OS installation/boot and stable local network connectivity.
- Application startup and restart behavior.
- Browser access to the interface.
- Core form interactions, validation, and configuration generation.
- Draft persistence using non-customer test data.
- Preview behavior and German/English switching.
- Access through the existing FRITZ!Box WireGuard VPN, if the chosen network setup permits it.
- CPU, memory, storage, and response-time observations.
- Clear documentation of limitations and failures.

Use lightweight services and avoid adding containers, database servers, or other components unless a measured requirement justifies them. Do not expose the device directly to the public internet. Do not use real customer data during this test.

### Proposed hardware after the Zero W test

The user's current selected shopping list is:

| Component | Selected item | User's purchase review |
|---|---|---|
| Single-board computer | Raspberry Pi 5, 4 GB RAM | Passed |
| Power supply | Official Raspberry Pi 27 W USB-C PSU | Passed |
| Case/cooling | Raspberry Pi 5 case with fan | Passed |
| Primary work storage | Crucial BX500, 240 GB SATA SSD | Passed |
| USB/SATA enclosure | ICY BOX IB-AC703-U3 | Passed |
| Enclosure price | €9.89 | Confirmed selection |

The user has also confirmed the shipping/total-cost review as Passed. The earlier subtotal of €214.97 excluded final shipping confirmation; do not reuse it as a definitive total.

**Purchase status: BLOCKED / NOT AUTHORIZED. No order has been placed or may be initiated from this record.** The user explicitly wants to postpone the purchase until the configurator has been specified, implemented, and tested on the existing Zero W.

A second external SSD is a possible later backup destination, not part of the current purchase. Ethernet connection to the FRITZ!Box is available as an option. Confirm actual device compatibility, power behavior, and sustained storage operation during setup; the shopping review is not a physical integration test.

### Backup principles

- Initial backup destination: exclusively a second external SSD, physically separate from the primary application SSD.
- No cloud/off-site backup is to be configured in the initial setup.
- Encrypt backups before writing them to the second external SSD; destination-drive encryption alone is not sufficient.
- Store the decryption key separately in a secure password manager or on a separate securely stored medium; never include it on the backup SSD or in the backup set.
- Limit key access to the owner and document recovery so backups remain decryptable after primary-device failure.
- Backups must be automated and encrypted before production use with real customer data.
- Run automated backups every 24 hours and create an additional on-demand backup before important system, application, or data changes.
- Retain 7 daily, 4 weekly, and 6 monthly backups; specify deterministic rotation and calendar-boundary behavior during implementation.
- Provide a configurator backup-status view with the last successful backup timestamp, latest attempt result, and due/overdue state for the next scheduled backup.
- Persistently flag failed, incomplete, or overdue backups for the owner's next visit. Define the exact overdue threshold and any notification mechanism during implementation; never report an incomplete backup as successful.
- Log restore tests separately from backup runs, recording timestamp, scope, outcome, and diagnostic errors.
- Run an automated restore test monthly in an isolated test directory or on a separate test device; verify database and media readability/consistency without overwriting production data.
- Complete and document an additional manual full restore test to a separate location/device before real customer data is used in production.
- Recovery point objective (RPO): maximum target data loss of 24 hours, aligned with the daily backup interval and subject to the latest successful backup.
- Recovery time objective (RTO): target to restore the configurator within 8 hours after a relevant outage. This is a planning target, not a guaranteed service level; validate it through restore exercises.
- Keep the restore procedure and test evidence available for recovery.
- A second SSD at the same location does not protect against theft, fire, or other events affecting both devices. This limitation is accepted for the current setup: no additional backup at another location is currently planned or required, and this must not remain a recurring pre-production action item. If the business performs very well and grows substantially, the owner may revisit an off-site backup. The option is deferred, not permanently rejected.
- Do not treat the same SSD or the microSD card as an independent backup.
- If the backup SSD fails or becomes unavailable, show a prominent persistent warning and mark the backup destination unavailable. New backups count as protected only after a replacement drive is configured, encrypted before use, and a complete successful backup run is verified.
- Treat historical backups on the failed/unavailable SSD as unavailable until recovered and verified from a usable copy.
- **Primary SSD failure:** Mark the configurator unavailable. Replace the primary SSD, prepare a clean supported system/application installation, and restore the latest successful verified backup from the separate backup SSD. Restore the database and required media as one consistent recovery set.
- Preserve the failed primary SSD unchanged until potentially recoverable data has been assessed. Do not format or reuse it prematurely.
- Before returning to service, verify database integrity, projects/drafts, media and references, owner login, DE/EN desktop/mobile preview, and a successful new backup run. Record the restore point, elapsed recovery time, verification evidence, and any data loss; validate against the 8-hour RTO target.
- **Both primary and backup SSD unavailable:** Treat this as a potential complete data-loss incident. Preserve both drives; do not format, initialize, or reuse them. Assess recoverability (including specialist recovery where justified) and search for another independently verified copy. Restore only from data that has been recovered and verified. Never present an empty rebuild as successful recovery. If no usable data can be recovered, document the permanent-loss risk and obtain the owner's separate decision before a clean rebuild; RPO/RTO targets are not assumed achievable.

## 6. Proposed delivery sequence

1. Complete and approve this discovery record and the detailed configurator specification.
2. Inspect Template A's actual schema, runtime validation, and repository tests; map every required configurator field.
3. Build a minimal prototype and run it on the existing Raspberry Pi Zero W using synthetic data.
4. Record functional results, resource usage, network/VPN behavior, and limitations.
5. Finalize the technical choices left open in [configurator-specification.md](./configurator-specification.md), using the Pi 5 as the target host.
6. Only after the Zero W feasibility results and a separate explicit approval, reconsider purchasing the selected Raspberry Pi 5 setup.
7. Implement the owner-only MVP and complete Template A integration.
8. Run the one timed end-to-end benchmark through the finished configurator.
9. Add and verify Templates B and C through the same architecture.
10. Complete system QA and user acceptance before the public agency website production launch.

The public agency website release gate remains unchanged: the configurator and all three templates must be completed, tested, and accepted first. Limited internal lead research and acquisition preparation may continue in parallel.

## 7. Explicit non-goals for the configurator MVP

- Public customer access, multi-user roles, or a customer portal.
- An integrated automated lead-research/acquisition module; this is a separate future Zentrale module.
- Full CRM, lead pipeline, or customer operations dashboard.
- Automated scraping or bulk outreach.
- Automatic customer repository creation or production deployment.
- Automatic domain/DNS changes.
- Invoicing, accounting, or payment processing.
- Real customer data during the Raspberry Pi Zero W prototype test.
- Public exposure of the internal configurator.

## 8. Remaining decisions required before implementation

- [ ] Verify Python/Flask compatibility and acceptable performance on the Raspberry Pi Zero W; Pi 5 remains the production target.
- [ ] Select and verify the service manager and deployment/update procedure on Pi OS.
- [ ] Specify password hashing, TOTP enrollment, recovery-code handling, and session lifetime.
- [ ] Implement and test local CA issuance, client trust installation, certificate renewal, and key protection.
- [ ] Define draft retention/deletion policy and historical version limits.
- [ ] Backup schedule, encryption key custody, off-device destination, monitoring, and restore procedure.
- [ ] Preview isolation and the technical mechanism for loading the existing template safely.
- [ ] Exact package capability mapping, including any optional third-party features.
- [ ] Asset upload/storage approach and file validation limits.
- [ ] Reconcile the current Template A JSON Schema with the separate runtime validator where they differ.

The Pi 5 hosting role and VPN-only access boundary are no longer open decisions; see [configurator-specification.md](./configurator-specification.md).


## 9. Acceptance criteria for the specification phase

- [ ] The user has reviewed and approved the product scope and MVP user journey.
- [ ] Template A's existing schema/runtime contract has been inspected and mapped.
- [ ] Hosting and backend decisions are resolved and documented without contradicting repository architecture.
- [ ] Authentication, authorization, privacy, backup, and preview boundaries are specified.
- [ ] The Zero W test plan and evidence requirements are agreed.
- [ ] Hardware purchase remains separate and requires a later explicit user decision.
- [ ] A focused implementation task is created only after the specification is accepted.


---

## 10. Specification register

The authoritative, ordered specification backlog and decision status are maintained in [Section 15 of the functional and technical specification](./configurator-specification.md#15-specification-completeness-register-and-decision-backlog). Continue the discussion in that order. Do not treat the prototype test plan as a substitute for unresolved product/security/operations decisions.

The TOTP clock policy is now an agreed decision: accept the current 30-second window plus one adjacent window on either side (±30 seconds), synchronize the Pi clock through NTP whenever network connectivity is available, and show a clear warning when synchronization is unavailable. Remaining enrollment/clock-health edge cases are tracked as O-15 in the master register.

The project metadata and Project History baseline is agreed under O-02. Project History is the primary internal record of what was discussed, agreed, with whom, and when. The owner currently uses Apple Calendar/iCloud and Apple Reminders, but may maintain appointments and reminders manually outside the Zentrale. The Zentrale must remain product- and platform-independent; no Apple-specific companion, EventKit bridge, or native Reminders integration is required. Optional calendar exchange/synchronization is deferred under O-38 and may be reconsidered only if a simple, reliable, standards-based solution adds little complexity.

The project status model is also agreed under D-38. Each project has one manually manageable status: **Neuer Kontakt**, **Erstkontakt**, **Angebot / Abstimmung**, **Beauftragt**, **In Umsetzung**, **Abgeschlossen**, or **Verloren / Abgebrochen**. Status may be changed at any time; every change automatically creates a Project History entry containing the previous and new status, timestamp, owner, and optional comment. Follow-up dates and tasks are independent of status and appear on the dashboard when due. Archiving is a separate action, not a status, and archived projects remain accessible. Website draft/publication state is independent of project status. A prospective lead may start as a project in **Neuer Kontakt** and later become an active website project while retaining its existing history. The O-02 duplication decision is recorded as D-39: duplicates are independent projects with a new UUID and fresh timestamps; they copy the editable name with “(Kopie)”, template, package, current website draft/configuration, and project-associated media, but not customer/contact metadata, internal notes, Project History, or source status. They start in **Neuer Kontakt** and leave the source unchanged. Permanent deletion is agreed under D-40: archive first, then move to trash for 30 days with restore to archived state; after that, automatically and permanently delete project metadata, drafts/configuration, project-owned media, and Project History. Require project-name confirmation. Undo for ordinary changes/actions remains open.


**EML intake and archive decisions (owner-approved 2026-12-27):** Use one shared Windows-accessible SMB folder for incoming and outgoing `.eml` files. The final Windows path is `\\gdesign-pi\\email-import`; it maps only to `/srv/gdesign/data/email/import/` on the primary application SSD. The `import/` directory itself is the drop location—there is no additional `incoming/` subfolder. A dedicated authenticated owner-only Samba account provides read/write access to that share; the Zentrale service accesses `processing/` and `archive/` locally, and neither is exposed over SMB. The exact storage layout is `/srv/gdesign/data/email/{import,processing,archive/YYYY/MM}`; SQLite remains outside the share in application data. A background scanner polls every 10 seconds and applies D-79's three stable observations 5 seconds apart before reading a file. D-84's bounded retry/recovery policy applies (1, 5, and 15 minutes; then Manual review required). The full Windows/Samba/Pi, restart/crash-recovery, and backup/restore behavior still requires verification on the actual setup. See D-77 through D-99 and the remaining O-41 verification gate.

## O-41 — EML intake verification plan

O-41 is **Partly specified**. The approved operational design is captured in D-77 through D-99 and the master specification. Verification is divided into two distinct phases:

### Phase 1 — prepare and test without the target Pi

- Review a concrete test matrix for SMB path boundaries, stable-copy detection, scanner cadence, retry limits, idempotency, archive integrity, and backup/restore consistency.
- Use synthetic EML fixtures and temporary directories to exercise parsing, scan/retry behavior, repeated scans, and error cases.
- Add automated fault-injection and simulated process-restart tests at meaningful processing boundaries, including database-write/archive-move interruption.
- Verify that a repeated scan or retry cannot create duplicate email records, archive objects, Project History entries, or associations.
- Define the evidence to capture and list explicitly which claims cannot be established without the actual Windows/Samba/Pi/SSD environment.

Phase 1 is preparation and software-level verification only. It does not prove Windows authentication, real SMB copy behavior, Linux filesystem permissions, Pi reboot recovery, or the actual backup destination.

### Phase 2 — real environment acceptance

On the actual supported Windows PC and Raspberry Pi/SSD setup, verify the UNC path and dedicated Samba account, guest denial, share and filesystem boundaries, slow/interrupted file copies, real 10-second scanner behavior and D-79 stability observations, service restart and Pi reboot recovery, D-84/D-99 retry exhaustion/manual retry, unchanged archive originals, duplicate prevention, and a complete backup/restore into an isolated location. Record the commands/actions, timestamps, expected versus actual results, and evidence for each check.

### Exit gate

Keep O-41 **Partly specified** until Phase 2 passes. Automated tests and simulated crashes from Phase 1 cannot replace actual Windows/Samba/Pi/SSD acceptance. Any failed, untested, or inconclusive check remains open; do not claim end-to-end verification or close O-41 prematurely. No implementation, hardware purchase, production import, or deployment is authorized by this verification plan.
