# Veridian | Vendor Spend Intelligence (Hackathon Prototype)

Veridian explores how finance teams could surface suspicious vendor spend and review potential recovery actions before taking action. This is a single-page hackathon proof of concept, not a deployed spend-management system.

## What the prototype demonstrates

- Vendor-level spend overview, contract versus actual spend, risk indicators and trend charts using illustrative data.
- A review interface for duplicate invoices, rate anomalies, overages and unused services.
- An action playbook with approval dialogs and a simulated recovery tracker; approval changes local UI state only.
- A Claude API call is present for generating contextual explanations and approval rationales. The repository does not include a production API gateway or authenticated backend.

## Implementation

| Layer | Technology |
| --- | --- |
| Interface | React (single JSX component), inline styles and SVG charts |
| State | React hooks |
| AI integration | Claude Messages API call in the prototype |
| Data | Hard-coded sample vendors, transactions and playbook actions |

`spend-intelligence-agent.jsx` contains the UI, sample data and interaction logic. The checkout has no package manifest or standalone build configuration; it is a prototype source artifact, not an installable application.

## Status and scope

The anomaly records and financial amounts are demonstration data, not verified detection results or real recovered savings. Vendor integrations, invoice ingestion, automated anomaly detection, secure API proxy, persistent storage and real execution are future work. Do not use this prototype to make financial decisions.
