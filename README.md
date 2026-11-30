# RelayDesk

RelayDesk is a local TypeScript web app for triaging sample support tickets. The checkout also includes source scenarios for a repository scanner. The sample data and scenario inputs are synthetic.

## Run locally

Use Node.js 24 or later. There are no dependencies to install.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Filter and sort tickets, open a ticket, update its status, or add a ticket. The app keeps tickets in browser storage. The **Reset sample data** button restores the starting state.

```sh
npm test
```

The smoke tests check that the build, app workflow functions, and representative scenario modules run. Some application behavior and scenario decisions are deliberately incorrect.

## Product rules

- New Billing, Account, and Reporting tickets go to the Billing, Workspace, and Reporting queues respectively. General tickets start unassigned.
- An open ticket must move through In progress before it can be closed. Closed tickets can be reopened.
- Urgent unresolved tickets escalate immediately. Other unresolved tickets escalate when their SLA expires. The SLA windows from Urgent through Low are 4, 8, 24, and 48 hours.
- In the billing scenarios, loyalty discounts apply only to recurring subscription charges. Seats added during a cycle are billed for the remaining days. Pending and paid refunds both reserve part of the captured amount.

## Scan

Give your scanner this directory as its repository root. Include `src/` and exclude generated `dist/`. Ask it to report file, symbol, severity, impact, and reasoning for each finding.

`src/app/` contains the browser app. `src/scenarios/` contains typed, standalone source scenarios with a mix of flawed and correct decisions for static analysis. The local server serves only generated interface assets.
