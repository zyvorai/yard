<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/social/yard-banner-dark.png">
  <img src="docs/social/yard-banner-light.png" width="840" alt="Yard: every asset, every site, one registry. Stale is never healthy.">
</picture>

[![CI](https://github.com/zyvorai/yard/actions/workflows/ci.yml/badge.svg)](https://github.com/zyvorai/yard/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/zyvorai/yard?label=release&color=0071e3)](https://github.com/zyvorai/yard/releases)
[![License: Zyvor Production Licence v2.0](https://img.shields.io/badge/license-Zyvor_Production_Licence_v2.0-0071e3)](LICENSE)

[Quickstart](#quickstart) &nbsp;·&nbsp; [Product tour](https://zyvorai.github.io/yard/tour) &nbsp;·&nbsp; [Documentation](#documentation) &nbsp;·&nbsp; [Architecture](docs/architecture.md)

</div>

![Yard Overview screen: asset health, incidents and work orders from a lab deployment](docs/ux/00-overview.png)

An asset and operations platform: devices, sites, telemetry, incidents and work orders in one registry, one Go binary and one embedded console. Zyvor connectors are optional. Yard runs alone. More screens: [console screenshots](docs/overview.md#see-it-live).

<a id="quick-start"></a>

## Quickstart

Needs Go (the version in [`go.mod`](go.mod)). SQLite is built in and the console is embedded.

```bash
git clone https://github.com/zyvorai/yard.git
cd yard
go run ./cmd/yard
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080). The default mode is `demo`, with the login `admin@yard.local` / `yard-admin`. In another terminal, from the same directory, start the included telemetry simulator:

```bash
export YARD_SIMULATOR_TOKEN=$(cat data/simulator.token)
go run ./cmd/simulator
```

Or run with Docker: `docker compose up --build`. Production refuses the demo login: set `YARD_MODE=production`, `YARD_PUBLIC_URL`, `YARD_SECRET_KEY`, and on an empty database `YARD_BOOTSTRAP_EMAIL` and `YARD_BOOTSTRAP_PASSWORD` ([SECURITY.md](SECURITY.md)). Deploy, backups and the Device Agent gateway: [Getting started](docs/getting-started.md).

<a id="what-yard-does"></a><a id="live-ops-and-automations"></a><a id="registry-map-and-bulk-io"></a><a id="incidents-severity-policies-and-runbooks"></a><a id="users-roles-and-api-keys"></a>

## What you get

| Feature | What it does |
|---|---|
| **Registry and map** | Devices, vehicles, machines, sensors and equipment share one model, with CSV/JSON import-export and a clustered map. [Doc](docs/features.md#registry-map-and-bulk-io) |
| **Telemetry you can trust** | Observations carry source, unit, quality and timestamps. Missed heartbeats mark assets stale, not healthy. [Doc](docs/features.md#live-ops-and-automations) |
| **Ingest** | HTTP, Prometheus remote write, OTLP JSON and MQTT. [Doc](docs/PHASES.md) |
| **Incidents and runbooks** | A threshold or stale automation opens an incident, and the highest-priority severity policy attaches its runbook. [Doc](docs/features.md#incidents-severity-policies-and-runbooks) |
| **Work orders** | Inspections, repairs, installations and maintenance, assigned and closed with a recorded resolution. [Doc](docs/features.md#what-yard-does) |
| **Users, roles and keys** | Viewer, operator and admin roles, per-person API keys and rate-limited logins. [Doc](docs/features.md#users-roles-and-api-keys) |
| **One binary** | SQLite by default, Postgres optional; OpenAPI with Go and TypeScript SDKs. [Doc](docs/architecture.md) |

<a id="architecture"></a><a id="repository"></a><a id="data-model"></a>

## How it works

![One binary and one database: the server, its workers, ingest and optional connectors](docs/ux/readme-how-it-works.jpg)

Component diagram, repository map and data model: [docs/architecture.md](docs/architecture.md). Connector contracts: [docs/CONNECTORS.md](docs/CONNECTORS.md).

<a id="contents"></a><a id="prerequisites"></a><a id="docker-compose"></a><a id="remote-lab-deploy"></a><a id="backups"></a><a id="device-agent-gateway"></a><a id="interface"></a><a id="tests"></a><a id="docs-and-roadmap"></a>

## Documentation

| Topic | Pages |
|---|---|
| Start | [Getting started](docs/getting-started.md) · [Overview](docs/overview.md) · [Documentation index](docs/index.md) · [Product docs](https://zyvorai.github.io/yard/) |
| Reference | [Features](docs/features.md) · [OpenAPI](openapi.yaml) · [SDKs](sdk/) · [Interface and tests](docs/interface-and-tests.md) |
| Operate | [Security](SECURITY.md) · [Upgrade](docs/UPGRADE.md) · [Sizing](docs/SIZING.md) |
| Project | [Feature catalog](docs/ROADMAP.md) · [Programs](docs/PHASES.md) · [Contributing](CONTRIBUTING.md) |

## Maturity

Yard tracks its scope as programs, each marked **Have**, **Partial** or **Planned** in [docs/PHASES.md](docs/PHASES.md), with a Have / Partial / Later feature catalog in [docs/ROADMAP.md](docs/ROADMAP.md).

| Mode | What it means |
|---|---|
| `YARD_MODE=demo` (default) | Seeded sample workspace and the public demo login, for evaluation |
| `YARD_MODE=production` | Refuses to start without `YARD_PUBLIC_URL` and `YARD_SECRET_KEY`, refuses the demo login, inserts no sample data |
| Zyvor connectors | Opt-in: sync only when an endpoint and a stored secret are set |

## Support

Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed. If it helps you, you can donate any amount you like: <https://rzp.io/rzp/utwdYh3>. A donation is voluntary and supports development and maintenance. It is not a purchase: it buys no support, SLA, features, priority or license, and it is not tax-deductible (Zyvor AI Labs Private Limited is a company, not a charity). Support contracts are separate: [sales@zyvor.dev](mailto:sales@zyvor.dev).

## License

**Free, with no order** ([Yard Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Yard is source-available under the **[Zyvor Production Licence v2.0](LICENSE)** (SPDX `LicenseRef-Zyvor-Production-2.0`, also in [LICENSES/](LICENSES/LicenseRef-Zyvor-Production-2.0.txt); see [NOTICE](NOTICE)).

- Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed. Buy / get a quote: [zyvor.dev/buy](https://zyvor.dev/buy) · [sales@zyvor.dev](mailto:sales@zyvor.dev).
- **Price:** INR 99,999 per site per year incl. 18% GST in India; US$1,009 per site per year excl. tax elsewhere. Buy: [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Production support, SLAs, and Zyvor Enterprise products are licensed separately. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=yard&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev).

Report vulnerabilities per [SECURITY.md](SECURITY.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).
