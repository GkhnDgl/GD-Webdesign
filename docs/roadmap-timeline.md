# GD Webdesign — Visual Roadmap Timeline

**Planning baseline:** 2026-12-26  
**Planning horizon:** through 2027-06-30  
**Note:** All dates are planning targets, not guaranteed delivery dates. The public agency website may launch only after the configurator and all three templates have passed testing and user acceptance.

```mermaid
gantt
    title GD Webdesign — Roadmap to Agency Launch
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    tickInterval 2weeks

    section Planning
    Roadmap and configurator specification :r0, 2026-12-26, 2027-01-10

    section Configurator and templates
    Private configurator + Template A       :r1, 2027-01-11, 2027-02-28
    Template A timed benchmark (via configurator) :r2, 2027-03-01, 2027-03-14
    Master Template B                       :r3, 2027-03-15, 2027-04-11
    Master Template C                       :r4, 2027-04-12, 2027-05-09

    section Quality and release
    End-to-end tests, fixes and user acceptance :r5, 2027-05-10, 2027-06-06
    Agency production readiness and launch (approval required) :r6, 2027-06-07, 2027-06-30

    section Parallel internal preparation
    Lead research and acquisition preparation :leads, 2027-01-04, 2027-06-30

    section Deferred
    CRM and customer management (after launch) :crm, 2027-07-01, 2027-07-31
```

## Milestone overview

| Milestone | Target window | Exit condition |
|---|---|---|
| R0 — Roadmap and specification | Through 10 January 2027 | Scope, architecture, data contract, security and open decisions documented |
| R1 — Configurator and Template A | January–February | Owner-only configurator supports Template A, validation, draft save/resume and live preview |
| R2 — Template A benchmark | March | One timed sample-business setup completed through the configurator |
| R3 — Template B | March–April | Template B integrated into the shared configurator architecture |
| R4 — Template C | April–May | Template C integrated into the shared configurator architecture |
| R5 — QA and acceptance | May–early June | All three templates and configurator tested; user acceptance recorded |
| R6 — Agency production launch | By 30 June | Hosting, forms, domain, HTTPS and critical journeys verified; explicit launch approval obtained |

## Parallel and deferred work

- **Lead research:** limited internal preparation may run in parallel from 4 January through June. It does not authorize outbound contact.
- **CRM/customer management:** deferred until after the agency website launch; it is not a launch prerequisite.
- **Release gate:** do not launch the public agency website before the configurator and Templates A, B and C are complete, tested and accepted.
- **Approval boundary:** this timeline does not authorize production deployment, repository visibility changes, DNS changes or external communication.
