# Yard documentation

The README is the landing page; the detail lives here.

| Page | What it covers |
| --- | --- |
| [Getting started](getting-started.md) | Prerequisites, first run, Docker Compose, remote lab deploy, backups, Device Agent gateway |
| [Overview](overview.md) | Why Yard, recent work, console screenshots, related products |
| [Features](features.md) | What Yard does, live ops and automations, registry and map, incidents and runbooks, users, roles and API keys |
| [Architecture](architecture.md) | Boundaries, runtime layout, repository map, data model |
| [Interface and tests](interface-and-tests.md) | Console interface principles and the test gates |
| [Connectors](CONNECTORS.md) | Ingest and connector contracts |
| [Roadmap](ROADMAP.md) · [Phases](PHASES.md) | Feature catalog and programs 1–16 |
| [Sizing](SIZING.md) · [Upgrade](UPGRADE.md) · [Commercial](COMMERCIAL.md) | Capacity, upgrades, commercial terms |

[Back to the README](../README.md)

## Resources and roadmap

| Resource | Link |
| --- | --- |
| Product docs | [zyvorai.github.io/yard](https://zyvorai.github.io/yard/) |
| Feature catalog | [docs/ROADMAP.md](ROADMAP.md) |
| Programs 1–16 | [docs/PHASES.md](PHASES.md) |
| Connectors | [docs/CONNECTORS.md](CONNECTORS.md) |
| OpenAPI | [openapi.yaml](../openapi.yaml) |
| SDKs | [sdk/](../sdk/) — Go and TypeScript |
| Security | [SECURITY.md](../SECURITY.md) · [docs site](https://zyvorai.github.io/yard/docs/security) |

Shipped epics cover programs 1–16 in [docs/PHASES.md](PHASES.md): production modes and RBAC, durable actions, maintenance and field ops, telemetry (including optional Timescale), incidents, playbooks, twin and geofence, connectors, intelligence, identity, HA, energy, packs, releases, and the community edition boundary. Logistics routing stays deferred.
