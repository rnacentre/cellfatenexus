# CellFate Nexus

细胞命运决定计算模拟与仿真平台 · Cell Fate Simulation & Dynamics Platform

Local-first research portal for cell state, regulation, population composition, spatial mapping and phenotype attribution. Each view links the question to methods, datasets and papers with explicit evidence levels.

## Local development

Use Node.js 24 LTS or a compatible newer version.

```sh
npm ci
npm run dev
npm run validate
npm run lint
npm run typecheck
npm test
npm run build
npm run scan:public
npm run preview
npx playwright install chromium
npm run test:e2e
```

Use `PLAYWRIGHT_CHROME` to test with installed Chrome. Set `NEXUS_SCREENSHOTS=docs/screenshots` to save browser captures. The project uses hash routes and supports repository Pages paths and domain roots.

- [Audit](docs/audit.md) and [gaps](docs/gaps.md)
- [Architecture](docs/architecture.md) and [design](docs/design.md)
- [Deployment and rollback](docs/deploy.md)
- [Demonstration script](docs/demo-script.md) and [acceptance](docs/acceptance.md)
- [Taskboard plan](taskboard-plan.json)

Public metadata originates in `src/registry` and `content`. The original report, receipts, approvals and controlled datasets belong in local private storage. The `private/` path is ignored by Git, and it stays outside the static build.
