# Attack Path Mapper

Attack Path Mapper is a defensive graph-analysis tool for answering: **if one lab asset is exposed, what important systems could become reachable through existing trust relationships?**

It does not exploit hosts. Instead, you describe assets, trust links and known weaknesses in JSON. The tool calculates possible paths, assigns a risk score and shows the control changes that would break the path.

## Features

- Models assets as a directed security graph
- Finds all simple paths between an entry point and a protected target
- Scores each path using exposure, weakness severity and asset criticality
- Highlights the highest-risk path
- Suggests defensive choke points where a trust relationship can be removed or tightened
- Written in TypeScript with no runtime dependencies

## Run

```bash
npm install
npm run build
node dist/index.js sample-lab.json internet finance-db
```

During development:

```bash
npx tsx src/index.ts sample-lab.json internet finance-db
```

## Model

```mermaid
graph LR
  Internet --> VPN
  VPN --> Helpdesk
  Helpdesk --> AdminJump
  AdminJump --> FinanceDB
```

The included sample deliberately contains an overly broad helpdesk-to-admin trust relationship so the mapper has something meaningful to identify.

## Safe-use boundary

Use this with your own lab, architecture diagrams or authorized asset inventories. The project performs graph analysis only: no exploitation, credential attacks, scanning or persistence.

## Author

Hanaan Mir — `hanaanmir17`
