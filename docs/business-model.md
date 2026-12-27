# Business Model & Operating Concept — GD Webdesign

**Status:** Working strategy document. It records the source concept alongside later repository decisions. It is not a contract or evidence that a process is implemented.

## 1. Vision and positioning
GD Webdesign aims to provide high-quality, standardized websites for local small businesses through reusable, client-neutral master templates and a repeatable delivery process.

The intended value proposition:
- Professional, responsive websites focused on the customer's services and contact journey.
- Reusable templates and structured content/configuration to reduce repetitive work.
- A manageable setup process and clearly bounded monthly content care.
- Transparent package pricing for local businesses.

The original aspiration of delivery in under 48 hours is not a guarantee. Validate it through measured end-to-end work after the configurator and template workflow are complete.

## 2. Target groups and template mapping

| Target group | Examples | Planned template | Main emphasis |
|---|---|---|---|
| Crafts and outdoor services | Garden designers, painters, building cleaning | A | Visual references, services, contact |
| Local services and studios | Fitness, beauty, physiotherapy | B | Services, pricing where applicable, team, booking/contact |
| Gastronomy and food | Cafés, bistros, restaurants | C | Menu, opening hours, location and directions |

All three commercial packages are offered with each of the three industry templates. Template and package selection are independent; this is not nine separate template implementations. Delivery sequencing is defined only in [roadmap.md](./roadmap.md). Template capabilities and package definitions are canonical in [architecture.md](./architecture.md).

## 3. Product and delivery principles
- Keep master templates client-neutral.
- Separate presentation/layout from customer-specific content and configuration.
- Reuse the applicable template's existing data contract and validation.
- Keep customer assets, content, credentials, and personal data out of the shared public repository.
- Distinguish draft preparation, customer approval, publication, and ongoing content care.
- Public agency and customer websites are intended for Netlify. The private configurator is a separate local-first application; see [architecture](./architecture.md) and [configurator specification](./configurator-specification.md).

## 4. Customer acquisition and qualification
The original concept proposes researching local businesses whose websites are missing, outdated, or difficult to use on mobile devices. Research should use publicly accessible sources, record provenance, and retain only the minimum information needed for internal qualification.

Intended human-reviewed preparation:
1. Identify a potentially suitable business and record the research source.
2. Review its public website and identify concrete improvement opportunities.
3. Qualify and prioritize the lead.
4. Prepare an optional demo concept, proposal, or contact draft.
5. Have the owner review the material and decide whether external contact is appropriate.
6. Record responses and follow-ups if contact is separately authorized.

**Boundaries:** Limited internal/manual research may run in parallel. This document does not authorize outbound calls, emails, WhatsApp messages, proposals, or other external contact. No indiscriminate scraping, bulk messaging, or automated cold outreach is approved. Do not publish a demo using identifiable business information, logos, photographs, or other materials without checking permissions and obtaining required authorization. Legal basis, channel rules, minimization, source recording, retention, and opt-out handling must be assessed first; see [legal-compliance.md](./legal-compliance.md).

The earlier idea of preparing three live demos and a fixed list of 40 leads is historical planning material, not a current commitment. The current roadmap takes precedence.

## 5. Onboarding and content preparation
The original business plan describes a digital intake form for business details, branding preferences, images, and service bullet points, with an assisted telephone alternative.

The current architecture refines this into three equivalent intake channels after a contract has been agreed:
- A personal link completed by the customer.
- Authenticated internal intake during a meeting.
- Phone-assisted intake recorded by the owner.

All channels should populate one consistent, provider-independent customer/project data model. Provider selection remains open. Historical suggestions such as Tally or Google Forms are not selected providers.

AI-assisted copywriting may turn customer-provided bullet points into draft copy. Customer review and confirmation are required before content is approved for publication. The 15-minute telephone intake and WhatsApp asset-transfer ideas are options to evaluate, not mandatory approved procedures.

## 6. Customer relationship and service boundaries
The private GDesign Zentrale is intended as a central owner-operated workspace. Its first module is the website configurator. Lead research, CRM/customer management, and customer operations remain distinct future modules and follow the roadmap.

Monthly content care is limited to the agreed package allowance and boundaries in [architecture.md](./architecture.md). It is not unlimited maintenance, SEO, Google Business Profile management, or a third-party service promise.

## 7. Open business decisions
- Actual acquisition channels and permitted outreach process.
- Whether and under what permissions tailored demos may use identifying materials.
- Onboarding provider and data-processing arrangements.
- Contract duration, cancellation, payment schedule, deposit policy, and late-payment process.
- Actual setup effort and monthly service workload from measured projects.
- Whether the under-48-hour aspiration is feasible for a defined scope.

Financial assumptions are in [financial-plan.md](./financial-plan.md); legal verification topics are in [legal-compliance.md](./legal-compliance.md).
