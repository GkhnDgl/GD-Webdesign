# Architecture & Hosting Decisions — GD Webdesign

**Decision status:** Agreed target architecture; implementation is staged through the roadmap.  
**Last updated:** 2026-11-17

## 1. System boundaries

GD Webdesign is organized into three independently deployable website layers and a shared service layer.

| Area | Source repository | Hosting | Visibility |
|---|---|---|---|
| Agency website and initial master templates | Existing `GkhnDgl/GD-Webdesign` | Netlify project | Public website; private source repository after production migration |
| Internal website configurator | Separate private repository (to be created) | Raspberry Pi 5 on the owner's home network; LAN/WireGuard VPN only | Private, owner-authenticated application; no public internet exposure |
| Later internal dashboard / CRM | Separate private repository (to be created) | Hosting decision deferred until that phase | Private, authenticated application |
| Each customer website | One private repository per actual customer project | One Netlify project per customer | Public customer website; private source repository |
| Later dashboard backend | Dashboard-owned backend configuration and server functions | Provider and hosting to be evaluated during the later dashboard phase | Authenticated and server-side only |

The existing repository remains the agency website and master-template source initially. A separate template repository is not required until operational scale makes that separation worthwhile. The internal configurator is a separate application and is hosted on the owner's Raspberry Pi 5 as decided on 2026-12-27; this supersedes the former Netlify hosting target for the configurator only. The later CRM/dashboard remains a separate deferred application.


## 1A. Private configurator hosting

The private website configurator is hosted long-term on a Raspberry Pi 5 (4 GB RAM) at the owner's home. It is accessible only from the trusted home LAN or through the existing FRITZ!Box WireGuard VPN. No public port forwarding, public DNS endpoint, or direct internet exposure is permitted.

The existing Raspberry Pi Zero W is used only for the initial prototype and feasibility test. The Pi 5 is not purchased or commissioned until the user separately approves the purchase after the Zero W test and specification review.

The configurator has a separate private GitHub repository. GitHub stores source code, not customer records or secrets. The Pi runs the server-side application and private persistence layer. Application authentication and server-side authorization are required even for LAN/VPN requests. Firewall restrictions, secure sessions, encrypted transport, encrypted off-device backups, and a tested restore procedure are production prerequisites.

The configurator is an owner-operated internal tool with no high-availability commitment; home power, router, connectivity, and device failures may cause temporary unavailability. Netlify remains the target host for the public agency website and individual customer websites. The later CRM/customer-operations dashboard is a separate deferred scope.

The application runtime, database, internal certificate approach, media storage, backup destination, retention, and recovery process remain subject to the detailed configurator specification and Zero W feasibility test.

## 2. Agency website hosting migration

Current state to preserve accurately:
- The GitHub repository is currently public.
- GitHub Pages is the current published preview/hosting route.
- The target production host is Netlify.
- The source repository is intended to become private before the production launch.

Migration sequence:
1. Audit tracked files, repository settings, Git history, workflows, forms, asset paths, and deployment assumptions.
2. Identify any credential or personal data exposure. Revoke/rotate any credential ever exposed in public history; a visibility change alone is not remediation.
3. Connect Netlify to the existing GitHub repository with least-privilege repository access. Configure the production branch, build command, publish directory, environment variables, and deploy protections.
4. Validate a Netlify deploy while GitHub Pages remains available as the fallback. Check the actual published revision, page assets, localization, navigation, forms, security headers, redirects, HTTPS, and responsive behavior.
5. Confirm the GitHub App installation and repository access will continue to work after the repository is made private. Then, with explicit user approval, change repository visibility to private.
6. Re-run the Netlify production deployment and all critical checks after the visibility change.
7. Configure the production domain and DNS, verify HTTPS and canonical URLs, and obtain user acceptance.
8. Only after successful acceptance, disable GitHub Pages and treat Netlify as the production source of truth.

Important distinctions:
- A private GitHub repository can publish a fully public website. Source visibility and deployed-site visibility are separate controls.
- Protect deploy previews and branch deploys; do not assume that private source automatically makes every preview private.
- GitHub Pages does not apply Netlify-specific settings from `netlify.toml`. Validate headers, redirects, caching, and form handling on Netlify itself.
- Do not claim a production migration is complete based only on a green CI or deploy job.


## 3. Public lead capture and post-contract onboarding

The public agency website is responsible only for the agency showcase and low-friction, non-binding enquiries. The public contact form asks only for a name, email address, and short message. It must not collect detailed customer onboarding data from prospects.

Detailed onboarding starts only after a contract has been agreed. It is a separate customer/project workflow and must support three equivalent intake channels:
- A personal link the customer can complete independently.
- Authenticated internal intake during an in-person meeting, for example on an iPad.
- Phone-assisted intake, with the agency owner recording the customer's answers.

All channels should populate one consistent, provider-independent customer/project data model. The data model should cover customer/contact details, agreed package and contract status, business description and services, audience and website goals, branding, assets, page content, project planning, open questions, and approval status. This is a target model, not an implemented database.

Provider selection remains open. Evaluate hosted form providers and a custom implementation against privacy/data-processing terms, storage location, access control, file handling, portability, dashboard integration, cost, and administrative effort before the first pilot. Do not store customer submissions or private assets in this public repository. AI-assisted intake or copywriting is a later extension; customer confirmation is required before information becomes binding project data.

The private dashboard owns authenticated internal intake and subsequent customer operations. The public website must not expose an internal admin workflow or detailed onboarding form.

## 4. Internal dashboard

The dashboard is a separate private application, not an admin route in the public agency website.

### MVP modules

- **Overview:** leads, active customers, open tasks, service status, and key financial indicators.
- **Acquisition & Leads:** lead records, pipeline stages, website research, qualification/scoring, analysis notes, proposal preparation, contact drafts, approval workflow, and response history.
- **Customers:** customer and contact records, contracts, domains, websites, hosting projects, service requests, maintenance tasks, and activity history.
- **Tasks & Automations:** guided workflows, status tracking, notifications, and explicit confirmation before consequential actions.
- **Finance & Reporting:** read-only operational overview of setup revenue, recurring revenue, costs, contract/payment status, and customer-level profitability estimates. The MVP is not an accounting system and does not store bank or card credentials.

### Access and future extensibility

- Initially, only the owner has dashboard access.
- Design the data model so employee roles and a customer portal can be added later, without implementing either in the MVP.
- Require authenticated access and server-side authorization for every private data operation.
- Use least-privilege access, secure session handling, and MFA for administrative accounts where supported.
- Keep customer personal data out of the public agency repository and public template fixtures.

### Suggested service responsibilities

- **Supabase:** evaluate for relational data, authentication, and private file storage. Configure row-level security and test authorization boundaries before storing real customer data.
- **Netlify Functions:** privileged integrations and server-side operations. Secrets must be configured in Netlify environment variables and accessed only server-side.
- **Netlify hosting:** static dashboard frontend with authenticated backend access. A hidden URL is not access control.
- **Accounting provider:** evaluate a suitable external invoicing/bookkeeping tool separately. Integrate later if justified; do not build accounting into the dashboard MVP.

Provider choice, plan limits, pricing, data-processing agreements, retention, backups, and security settings must be checked before production use.

## 5. Lead acquisition workflow and safeguards

The intended assisted workflow is:
1. Research a local business and its publicly accessible website.
2. Record the minimum necessary business/lead information and source.
3. Analyze the website and qualify the lead with explainable criteria.
4. Prepare a tailored demo/proposal and contact draft.
5. Present the draft and proposed channel to the owner for review and approval.
6. Execute only actions that are legally permitted and specifically approved.
7. Track replies and follow-ups; retain the history.
8. Convert an interested prospect into a customer without losing the prior lead history.

Do not build indiscriminate scraping or automated cold-email campaigns. Before any outreach automation is enabled, verify the applicable legal basis, channel-specific marketing rules, data minimization, retention, and opt-out handling. The tool must not send messages or make external commitments without explicit approval.

## 6. Customer website operating model

- Create a private GitHub repository and an independent Netlify project when a real customer project begins.
- Initialize the customer repository from the approved client-neutral master template; never place real customer data back into the shared master template.
- Keep customer domains registered to the customer where possible. GDesign may manage DNS and technical settings under documented authorization.
- Initially perform domain provisioning, project setup, and deployment manually with a documented checklist. Automate only after the manual workflow has been proven.
- Keep each customer's deployment, environment variables, domain configuration, and access independent.

## 7. Automation and approval policy

Start with human-reviewed assistance. Require explicit confirmation before:
- changing repository visibility or permissions;
- changing production hosting, domains, DNS, or deployment settings;
- sending an external message or proposal;
- changing customer contract or payment state;
- deleting customer data or resources;
- triggering other irreversible or financially consequential operations.

Log important actions and their actor, timestamp, target, and result. Never report an action as successful until the provider confirms it.

## 8. Delivery sequence

The roadmap defines the staged delivery:
- **M1.4:** migrate the agency website from GitHub Pages to Netlify and make the source repository private after verification and approval.
- **M2.3:** deliver the private acquisition/CRM MVP while manual lead research and demo preparation continue.
- **M3.3:** extend the dashboard with active customer operations after the first pilot onboarding.
- **Later phases:** improve integrations and automation only when actual customer volume and operating evidence justify them.

## 9. Commercial packages and industry-template relationship

The commercial package and the industry template are separate selections. Every package is offered for every industry category; do not create a separate template for each package combination.

| Industry category | Starter | Business | Profi / Growth |
|---|:---:|:---:|:---:|
| Craft & outdoor services (Template A) | Available | Available | Available |
| Local services & studios (Template B) | Available | Available | Available |
| Gastronomy & food (Template C) | Available | Available | Available |

This is the agreed offer structure. It does not imply that Templates B and C have already been implemented; template delivery status remains governed by the roadmap.

### Agreed package prices and monthly content-care allowance
This section is the canonical source for package prices, included capabilities, content-care allowances, and service boundaries. Public website copy, translations, roadmap, and configurator documentation must remain aligned with it.

| Package | One-time setup fee | Monthly fee | Monthly content-care allowance |
|---|---:|---:|---:|
| Starter | €349 | €29 | 15 minutes |
| Business | €549 | €39 | 30 minutes |
| Profi / Growth | €899 | €59 | 30 minutes |

These are the currently agreed commercial working prices. The current startup plan is to apply the German small-business VAT scheme (Kleinunternehmerregelung) under § 19 UStG, provided the statutory conditions are met. Confirm eligibility and the formal tax setup before public launch or invoicing. If the business later moves to standard VAT treatment, update customer-facing prices and tax wording. Contract wording, payment terms, and future price changes must also be confirmed before contractual publication.

### Starter

- Single-page website.
- Responsive layout.
- Business information and contact options.
- SEO basics.
- 15 minutes of monthly content care.

### Business

Includes the meaningful Starter capabilities, plus:

- Expanded content sections.
- Reference gallery / slider.
- WhatsApp contact button.
- Enhanced local SEO.
- 30 minutes of monthly content care.

### Profi / Growth

Includes the meaningful Business capabilities, plus:

- One-time Google Business Profile review and optimization during initial setup, subject to customer access and authorization.
- Google Maps integration on the website.
- A direct Google review link or an appropriately selected review tool.
- 30 minutes of monthly content care.

The Profi package does not include ongoing Google Business Profile administration, review monitoring or replies, recurring profile posts, active review campaigns, ongoing SEO campaigns, or ranking guarantees.

### Monthly content-care boundaries

- The allowance applies per calendar month.
- Unused minutes expire at month-end and do not roll over.
- Included content care covers small changes to existing content, such as text edits, image replacements, opening-hours and contact-detail updates, and adjustments to existing service descriptions.
- Larger redesigns, extensive new pages, and new functionality are outside the allowance and require a separate estimate.
- Additional work is only started after the customer has approved the scope and separate cost.
- Requests and time spent must be documented.
- Defects caused by GD Webdesign's own implementation are corrected without consuming the customer's content-care allowance. This does not create an unlimited maintenance or third-party service guarantee; responsibilities and exclusions must be described clearly in the customer agreement.

### Shared package-definition rules for the future configurator

- Model package capabilities independently from industry-specific template sections.
- Resolve package inheritance explicitly: Business includes the meaningful Starter capabilities; Profi includes the meaningful Business capabilities.
- Do not interpret “includes” as a promise that every industry-specific section is identical. The selected template determines the applicable content structure; the package determines the commercial capabilities.
- Keep optional third-party integrations, provider fees, and technical feasibility explicit. In particular, finalize the implementation and privacy requirements for review widgets/tools before promising a specific provider or data feed.
- Treat the package matrix as the agreed commercial working baseline, not as finalized legal terms.
