# Project Roadmap — GD Webdesign

**Project start:** 2026-11-01  
**Revised planning horizon:** 7 months, through 2027-05-31  
**Revision:** Hosting migration and staged internal dashboard scope added on 2026-11-17.  
**Status convention:** Dates are estimates, not evidence of completion. All new work starts as **Planned** unless repository evidence supports another status.

## Overview

The original six-month horizon is extended to seven months to accommodate the Netlify production migration and the two staged dashboard milestones. The current `main` branch is ahead of the earlier Phase 1 schedule in two respects: M1.1 was accepted early, and the complete Master Template A configuration implementation for M1.2 was merged on 2026-11-15 (three days before the original 2026-11-18 target). The agency homepage already contains a working template showcase and enquiry forms. However, the under-20-minute customer setup target still lacks a timed walkthrough, and the scope of M1.3 is limited to the public showcase and low-friction contact journey. Therefore M1.2 and M1.3 are not marked fully complete. The Phase 1 dates have been pulled forward modestly; the overall horizon remains 2027-05-31 because the added hosting and dashboard scope still requires delivery and verification time.

The live hosting migration has not happened: `main` is still public and the latest successful production workflow observed on 2026-11-15 is GitHub Pages. A successful Netlify deploy-preview check exists for PR #44, but that does not prove a production Netlify project, domain, HTTPS, or private-repository integration has been accepted.

The roadmap keeps the original commercial targets as goals, not guarantees: at least 40 qualified leads, 1–2 paying pilot customers, 4–6 active customers during scaling, and a target of 8–10 active support contracts by the end of the revised horizon.

## Target repository and deployment architecture

- **Agency website and master templates:** retain the existing `GkhnDgl/GD-Webdesign` repository initially. It remains public during development, then is switched to private as part of the approved production migration. Netlify serves the public agency website; private source code does not make the published website private.
- **Internal dashboard:** separate private repository and separate Netlify project, with authentication and a protected backend. It is not an `/admin` area of the public agency website.
- **Customer websites:** create a separate private GitHub repository and separate Netlify project for each customer when that customer project is started. Do not create empty customer repositories in advance.
- **Shared backend services:** evaluate Supabase for database, authentication, and private file storage; use Netlify Functions for privileged server-side operations. Select concrete plans and configure access controls before implementation.
- **Domains:** initially manage domain registration and DNS manually through the selected provider. Preserve the customer as the legal domain holder; document delegated technical administration.
- **Automation:** start with assisted workflows and explicit user approval before consequential actions. Do not send unsolicited marketing messages automatically. Lead research and contact preparation must respect applicable privacy and marketing rules.

See [Architecture & Hosting Decisions](architecture.md) for boundaries, security requirements, and the staged operating model.

## Revised Gantt schedule

The dates below are planning estimates reconciled with the `main` branch as of 2026-11-17. Parallel work is intentional where noted.

```mermaid
gantt
    title GD Webdesign — Revised Seven-Month Roadmap
    dateFormat YYYY-MM-DD
    axisFormat %d %b %Y
    tickInterval 1week

    section Phase 1 — Technical foundation and production hosting
    P1 Technical foundation and hosting migration :p1, 2026-11-01, 2026-12-12
    M1.1 Repository and Core Template A            :milestone, m11, 2026-11-10, 0d
    M1.2 Config separation validated               :milestone, m12, 2026-11-15, 0d
    M1.3 Showcase and contact journey                :milestone, m13, 2026-11-28, 0d
    M1.4 Netlify production migration               :milestone, m14, 2026-12-12, 0d

    section Phase 2 — Lead generation and acquisition dashboard
    P2 Lead generation and acquisition workflow    :p2, 2026-12-13, 2027-01-24
    M2.1 Research and 40 qualified leads            :milestone, m21, 2027-01-02, 0d
    M2.2 Three demos and outreach templates         :milestone, m22, 2027-01-24, 0d
    M2.3 Internal CRM and acquisition MVP           :milestone, m23, 2027-01-24, 0d

    section Phase 3 — Market entry and customer operations
    P3 Market entry, pilot customers and operations :p3, 2027-01-25, 2027-03-08
    M3.1 First outreach campaign                    :milestone, m31, 2027-02-07, 0d
    M3.2 First contract and onboarding              :milestone, m32, 2027-02-21, 0d
    M3.3 Customer operations MVP                    :milestone, m33, 2027-03-08, 0d

    section Phase 4 — Scaling
    P4 Scaling and routine building                  :p4, 2027-03-09, 2027-04-22
    M4.1 Acquisition rhythm and referrals            :milestone, m41, 2027-04-02, 0d
    M4.2 Feedback loop and Template B prep           :milestone, m42, 2027-04-22, 0d

    section Phase 5 — Consolidation
    P5 Consolidation and Template B launch           :p5, 2027-04-23, 2027-05-31
    M5.1 Master Template B launch                    :milestone, m51, 2027-05-15, 0d
    M5.2 Financial and automation review             :milestone, m52, 2027-05-31, 0d
```

## Milestone register

| ID | Phase | Task / milestone | Start date | End date | Status |
|---|---|---|---|---|---|
| P1 | 1 — Technical foundation | Technical foundation, standardization, and production hosting migration | 2026-11-01 | 2026-12-12 | In progress |
| M1.1 | 1 — Technical foundation | GitHub repository, workflows, responsive Master Template A, local fonts | 2026-11-01 | 2026-11-10 | Completed (user accepted 2026-10-31) |
| M1.2 | 1 — Technical foundation | Complete configurable customer content, schema/runtime validation and automated tests; timed sample-business setup under 20 minutes remains to be evidenced | 2026-11-11 | 2026-11-15 | In progress — implementation merged and nine browser acceptance areas passed; timed walkthrough outstanding |
| M1.3 | 1 — Technical foundation | Agency showcase and low-friction public contact journey | 2026-11-16 | 2026-11-28 | In progress — showcase and general enquiry form exist; simplified contact journey and manual acceptance remain to be verified |
| M1.4 | 1 — Technical foundation | Audit public repository and Git history; connect Netlify; verify build, forms, headers, assets, redirects, and production behavior; switch repository to private after successful validation; configure domain/HTTPS; retire GitHub Pages only after user acceptance | 2026-11-29 | 2026-12-12 | Planned — Netlify PR deploy-preview check observed; production migration not verified |
| P2 | 2 — Lead generation | Lead generation, outreach preparation, and acquisition dashboard | 2026-12-13 | 2027-01-24 | Planned |
| M2.1 | 2 — Lead generation | Research local businesses and compile at least 40 qualified leads | 2026-12-13 | 2027-01-02 | Planned |
| M2.2 | 2 — Lead generation | Brand three demo sites and prepare legally reviewed outreach templates | 2027-01-03 | 2027-01-24 | Planned |
| M2.3 | 2 — Lead generation | Build the private internal CRM/acquisition MVP: lead records, pipeline, research notes and scoring, AI-assisted website analysis and contact-draft preparation, review/approval before actions, and response tracking | 2026-12-29 | 2027-01-24 | Planned |
| P3 | 3 — Market entry | Market entry, pilot customers, and customer operations | 2027-01-25 | 2027-03-08 | Planned |
| M3.1 | 3 — Market entry | Send the three demos and conduct the first outreach follow-ups using the approved, legally permitted channels | 2027-01-25 | 2027-02-07 | Planned |
| M3.2 | 3 — Market entry | Sign first contract(s), complete post-contract onboarding through a personal link, authenticated iPad-assisted intake, or phone-assisted intake; launch on customer domain with SSL and review delivery effort | 2027-02-08 | 2027-02-21 | Planned |
| M3.3 | 3 — Market entry | Extend the dashboard for active customers: contacts, contracts, domains, websites/Netlify projects, service tasks, maintenance status, activity history, and a read-only financial overview; no bookkeeping or invoicing engine in this MVP | 2027-02-22 | 2027-03-08 | Planned |
| P4 | 4 — Scaling | Scaling and routine building | 2027-03-09 | 2027-04-22 | Planned |
| M4.1 | 4 — Scaling | Establish five personalized contacts per week and start referral marketing | 2027-03-09 | 2027-04-02 | Planned |
| M4.2 | 4 — Scaling | Analyze feedback, improve reusable CSS/JS components, prepare Master Template B | 2027-04-03 | 2027-04-22 | Planned |
| P5 | 5 — Consolidation | Consolidation and Template B launch | 2027-04-23 | 2027-05-31 | Planned |
| M5.1 | 5 — Consolidation | Launch Master Template B for fitness, beauty, and practice/service businesses; include booking links and pricing tables | 2027-05-01 | 2027-05-15 | Planned |
| M5.2 | 5 — Consolidation | Review customer-care time against recurring revenue, operating costs, and the appropriate next automation level | 2027-05-16 | 2027-05-31 | Planned |

## Phase exit targets

| Phase | Target outcome |
|---|---|
| 1 | Sales-ready Master Template A, validated `config.json` workflow, agency showcase and onboarding form, and accepted public Netlify production deployment from a private source repository |
| 2 | At least 40 qualified regional leads, three demo prototypes, prepared outreach scripts, and a usable private acquisition/CRM MVP |
| 3 | 1–2 paying pilot customers, tested end-to-end onboarding and launch process, and a customer operations MVP for managing active engagements |
| 4 | Progress toward 4–6 active customers, repeatable outreach, and a prepared second template |
| 5 | Target of 8–10 active support contracts, Master Template B launched, and financial/automation review completed |

## Scope boundaries and dependencies

- M1.4 is a release gate for the agency website, not a reason to stop all Phase 2 preparation. Lead research and demo preparation may proceed while migration work is being completed.
- Do not switch the repository to private until Netlify's Git integration has been verified with the intended permissions and the production deployment has been tested. Do not disable GitHub Pages until the Netlify site, domain, HTTPS, forms, and critical journeys have been accepted.
- If a credential was ever committed to the public repository or its history, revoke/rotate it. Making the repository private does not undo prior exposure.
- M2.3 is intentionally a small internal MVP. Manual lead research remains valid; do not delay outreach while building advanced scraping, bulk automation, or integrations.
- M3.3 depends on the customer and contract data model established during the first pilot. Keep finance to operational metrics (revenue, recurring revenue, costs, payment/contract status); use a dedicated accounting/invoicing provider rather than building bookkeeping into this milestone.
- The dashboard is private and authenticated. Employee roles and a customer portal are future extensions, not MVP requirements.
- Customer repositories and Netlify projects are created per actual customer project, not pre-provisioned.
- Use explicit user approval before changing repository visibility, production domains/DNS, production deployment settings, or sending external communications.
- The revised plan retains the seven-month horizon through 2027-05-31, but pulls the Phase 1 exit and all downstream phase starts forward by nine days compared with the first PR draft. This recovery is based on M1.2 implementation and the agency showcase already being present on `main`; it does not treat the timed setup walkthrough, revised M1.3 contact journey, or production Netlify migration as complete.

## Planning notes

- The original start date remains **2026-11-01**. The revised horizon ends **2027-05-31**.
- **M1.1 Early Acceptance:** M1.1 was formally accepted by the user on **2026-10-31**, ahead of its planned calendar window. This status is preserved from the prior roadmap.
- The original source plan uses relative labels such as “Tag 1–10” and “Woche 5–6” without explicit calendar dates. The calendar dates above are estimates anchored to the project start and updated to include the new scope.
- Statuses reflect repository evidence available on `main` as of **2026-11-17**. M1.2 is not marked fully complete because the timed setup walkthrough remains outstanding. M1.3 covers the agency showcase and low-friction public enquiry only; post-contract onboarding belongs to M3.2. The latest successful production workflow observed is GitHub Pages on 2026-11-15; PR #44 has a successful Netlify deploy-preview check, not a verified production migration.
- Financial assumptions and the 12-month revenue scenario remain in the source business calculation. Additional dashboard/backend subscription costs are not yet priced; update the financial model after selecting actual providers and plans.

## Commercial package baseline and configurator dependency

The agreed commercial model is documented in [Architecture & Hosting Decisions](architecture.md#9-commercial-packages-and-industry-template-relationship). Starter, Business, and Profi / Growth are offered across all three industry categories (Craft & outdoor services, Local services & studios, and Gastronomy & food). Package selection and industry-template selection are independent; the model is nine offer combinations built from three package definitions and three industry categories, not nine separate templates.

The current working prices and monthly content-care allowances are:
- Starter: €349 setup, €29/month, 15 minutes of monthly content care.
- Business: €549 setup, €39/month, 30 minutes of monthly content care.
- Profi / Growth: €899 setup, €59/month, 30 minutes of monthly content care.

The future private dashboard configurator must use this separation and reflect the agreed capability inheritance and service boundaries. The configurator scope and implementation are not completed by documenting this commercial baseline. The timed Master Template A benchmark should be performed through the configured customer workflow once that workflow is available, avoiding a redundant manual benchmark beforehand.

The package matrix is a commercial working baseline, not finalized contract wording. The current startup plan is to apply the Kleinunternehmerregelung under § 19 UStG, subject to eligibility and formal tax setup before launch. Payment terms, precise third-party review-tool implementation, and legal terms remain to be confirmed before contractual publication.
