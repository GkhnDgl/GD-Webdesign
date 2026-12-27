# Financial Plan & Commercial Calculations — GD Webdesign

**Status:** Planning model, not accounting, tax, investment, or legal advice. Figures originate in the earlier Roadmap und Kalkulation attachment and are retained as assumptions, not verified quotes or actual operating costs.

## 1. Sources of truth
- Package prices, inclusions, and monthly content-care allowances are defined exclusively in [architecture.md](./architecture.md).
- This document models financial implications; it must not redefine package scope or pricing.
- Replace estimates with actual invoices, provider quotes, tax treatment, and measured workload.
- Figures are nominal EUR and exclude taxes unless stated otherwise. Confirm VAT treatment before invoicing.

## 2. Historical monthly fixed-cost assumptions

| Cost category | Original estimate / month | Original rationale |
|---|---:|---|
| Netlify | €0–19 | Free tier initially; possible paid tier |
| Agency domain / DNS | €5 | Domain and DNS |
| Workspace / email | €6 | Professional business email |
| Form provider | €0 | Free tier assumed sufficient |
| AI tooling | €20 | Copywriting support |
| Bank / payment processing | €5 | Business account/payment |
| Legal text service | €10 | Legal text/update service |
| **Estimated total** | **€46–65** | **€55 planning midpoint** |

These estimates may be outdated, overlap with subscriptions, omit usage-based charges, or change with plan limits. No form provider has been selected. Netlify relates to public websites, not the private local-first configurator. Use €55/month only as a historical illustrative baseline until each item is verified against the actual provider, plan, currency, taxes, and usage.

## 3. Historical variable-cost assumption
The source model assumed approximately €1.00–1.50 per customer/month for a domain where the agency pays, with hosting and SSL treated as €0 under its static-hosting assumption. It used €1.50/customer/month as a simplifying variable-cost assumption.

This is unconfirmed. Domain ownership/payment, hosting limits, email, paid integrations, transaction fees, support, and customer-specific expenses may change the result. Customer-owned domains are preferred where practical; see [architecture.md](./architecture.md).

## 4. Contribution model using current package prices

The calculations use current package prices in architecture.md and the unverified €1.50/month variable-cost assumption.

| Package | Setup fee | Monthly fee | Assumed variable cost/month | Illustrative monthly contribution before fixed costs |
|---|---:|---:|---:|---:|
| Starter | €349 | €29 | €1.50 | €27.50 |
| Business | €549 | €39 | €1.50 | €37.50 |
| Profi / Growth | €899 | €59 | €1.50 | €57.50 |

This contribution is not profit. It excludes owner labour, taxes, acquisition, refunds, churn, payment fees not included above, insurance, equipment, and other overhead.

### Illustrative package mix
The source assumed 20% Starter, 70% Business, and 10% Profi / Growth. This is hypothetical, not observed customer behavior.

- Weighted average setup revenue: 0.2 × €349 + 0.7 × €549 + 0.1 × €899 = €544.
- Weighted average monthly revenue: 0.2 × €29 + 0.7 × €39 + 0.1 × €59 = €39.
- At €1.50 assumed variable cost, weighted average monthly contribution is €37.50.

Revisit the mix when actual sales data exists.

## 5. Illustrative break-even calculation
Using the historical €55/month fixed-cost midpoint and €37.50 weighted contribution: €55 / €37.50 = 1.47.

Under those assumptions, two active customers at weighted-average contribution cover the modeled €55 monthly fixed costs. Two Business customers contribute €75 before fixed costs.

This is a narrow operating-cost calculation, not full economic break-even. It excludes owner compensation, taxes, one-time setup costs, contingency, and potentially material variable expenses.

## 6. Historical 12-month growth scenario — not a forecast
The source modeled 13 new customers over 12 months, all on Business, with no churn. New customers by month: M1 0, M2 0, M3 1, M4 1, M5 1, M6 1, M7 1, M8 2, M9 1, M10 2, M11 1, M12 2.

The source arithmetic:
- 13 new customers.
- €7,137 setup revenue (13 × €549).
- €507 MRR at month 12 (13 × €39).
- €2,496 sum of monthly recurring revenue across the modeled months.
- €9,633 total modeled revenue (setup plus monthly recurring revenue).
- €660 modeled fixed costs (12 × €55).
- €8,973 arithmetic surplus before tax and omitted costs.

These are not a forecast, target, promise, or expected result. The scenario assumes no churn, uninterrupted acquisition, one package, immediate monthly billing from acquisition month, and unchanged fixed costs. It omits owner labour, taxes, acquisition costs, payment costs, refunds, setup capacity constraints, and potentially material expenses. Rebuild when actual sales, churn, billing dates, and costs are known.

## 7. Capacity and service workload
The source estimated about two hours per new customer:
- Initial discussion and onboarding check: 30 minutes.
- Configuration entry and image optimization: 45 minutes.
- AI copy draft and refinement: 30 minutes.
- Domain setup and deployment: 15 minutes.

At a €549 Business setup fee, dividing by two hours gives €274.50 gross setup revenue per estimated delivery hour. This is not an effective wage or profit rate: sales, administration, revisions, taxes, fixed costs, and omitted tasks are excluded. The estimate is unvalidated and must be measured during the single agreed end-to-end benchmark through the configurator and later projects.

The source also assumed average actual care usage of 15 minutes per customer per quarter (five minutes/month), or 65 minutes/month across 13 customers. This is speculative actual usage, not the package entitlement. Current Business and Profi / Growth allowances are 30 minutes per calendar month; Starter is 15 minutes. Capacity planning should model both contractual maximum included allowance and observed actual usage. Agency implementation defects do not consume the customer's allowance, as specified in architecture.md.

## 8. Historical recommendations — not approved decisions
The attachment suggested a 12-month minimum contract term, 50% setup payment on order and 50% at domain launch, and deferring new-template/automation investment until five active customers. These are unapproved proposals, not current contract terms or project rules. Decide contract duration, payment milestones, and investment thresholds separately.

## 9. Inputs required before relying on this model
1. Current provider quotes and actual monthly invoices.
2. Actual domain/hosting/payment costs per customer and who pays them.
3. Confirmed tax treatment and invoicing setup.
4. Measured setup time and actual revision/support workload.
5. Actual package mix, acquisition conversion, billing start dates, and churn.
6. Owner time and minimum desired compensation.

Until then, use this document only for transparent scenario analysis.
