# Yard overview

Why Yard, recent work, console screenshots, how the parts fit and the related products.

[Back to the README](../README.md)

## Why Yard

Yard is a standalone registry for physical operations. A device is one asset kind; vehicles, machines, sensors, and equipment share the same model. Device Agent, Nodra, Fleet, and OTA plug in when you need them — you can install Yard without installing anything else in the Zyvor suite.

Yard stays honest when data goes quiet: observations carry source, unit, quality, and timestamps; missed heartbeats mark assets **stale** rather than healthy; automations open incidents with severity policies and runbooks so operators know what to do next.

| When this happens… | Yard gives you… |
|---|---|
| Devices, vehicles and machines live in different spreadsheets and tools | One asset model for every kind, placed on sites and a clustered map, with CSV/JSON import and export |
| A sensor goes quiet and the dashboard still shows green | A background stale ticker: missed heartbeats mark assets **stale**, not healthy |
| An alert fires and nobody knows what to do next | Automations open incidents, and the highest-priority severity policy attaches its runbook |
| The fix happens, but the record of it doesn't | Work orders for inspections, repairs, installations and maintenance, closed with a recorded resolution on the asset timeline |
| Telemetry values arrive with no context | Observations that carry source, unit, quality and timestamps |
| Operations tools need to talk to the rest of your stack | Webhook, Slack, email and PagerDuty actions, OpenAPI 3.0 with Go and TypeScript SDKs, and optional Zyvor connectors |

![Capabilities at a glance: Registry, Telemetry, Respond, Govern](ux/readme-capabilities.jpg)

## What's new

Recent work on `main` (see the [programs page](PHASES.md) for the full status):

| Area | What shipped |
|---|---|
| Telemetry ingest | Prometheus remote write, OTLP JSON and MQTT (`YARD_MQTT_URL`) next to HTTP ingest |
| Typed observations | Number, integer, counter, bool, text, json, ref, enum, event and histogram values with sequence and quality metadata |
| Storage | Hourly rollups for numeric rows older than 24 hours, admin retention, optional TimescaleDB hypertables |
| Smarter thresholds | A threshold holds until it stays true, and noise inside a band is ignored (debounce, hysteresis, flap counts) |
| Field work | Parts and labor on work orders, and field work that can finish offline |
| Releases | Tagged amd64 and arm64 binaries with checksums and build info |

## See it live

Live UI captures from a lab deployment — not mockups. Full tour: [Product tour](https://zyvorai.github.io/yard/tour) · [Console features](https://zyvorai.github.io/yard/docs/guides/console).

<div align="center">

![Yard Overview — asset health, incidents, and recent activity](ux/00-overview.png)

</div>

<table>
<tr>
<td width="33%"><img src="ux/01-assets.png" alt="Assets — search, kinds, health, bulk import/export"><br><sub>Assets — search, kinds, health, bulk import/export</sub></td>
<td width="33%"><img src="ux/02-sites.png" alt="Sites — factories, warehouses, locations"><br><sub>Sites — factories, warehouses, locations</sub></td>
<td width="33%"><img src="ux/03-map.png" alt="Map — MapLibre full-bleed with clustered pins"><br><sub>Map — MapLibre full-bleed with clustered pins</sub></td>
</tr>
<tr>
<td width="33%"><img src="ux/04-telemetry.png" alt="Telemetry — freshness, quality, sparklines"><br><sub>Telemetry — freshness, quality, sparklines</sub></td>
<td width="33%"><img src="ux/05-work-orders.png" alt="Work orders — inspections, repairs, maintenance"><br><sub>Work orders — inspections, repairs, maintenance</sub></td>
<td width="33%"><img src="ux/06-automations.png" alt="Automations — threshold and stale rules"><br><sub>Automations — threshold and stale rules</sub></td>
</tr>
</table>

## How it fits together

![One binary, one database; connectors when you want them](ux/readme-how-it-works.jpg)

Yard owns the operations surface. Everything else stays where it lives.

| Component | Responsibility |
| --- | --- |
| **Yard** | Asset registry, sites, workflows, incidents, shared UI |
| **Device Agent** | Hardware discovery, health, local diagnostics |
| **Nodra connector** | Pull decoded telemetry / twins into ingest |
| **Zyvor Fleet connector** | Lifecycle / rollout / OTA-device progress |
| **OTA connector** | Campaign list display; execution stays elsewhere |
| **HTTP / simulator** | Zero-dependency evaluation path |

Device Agent reports physical capability. Nodra interprets protocols. Fleet owns desired state. Optional connectors sync when an endpoint and a stored secret are set. Full contracts: [docs/CONNECTORS.md](CONNECTORS.md). Component diagram, repository map and data model: [docs/architecture.md](architecture.md).

## Part of the Zyvor stack

| Product | Role next to Yard |
|---|---|
| **Yard** | Asset registry, sites, telemetry, incidents and work orders |
| **[Zyvor Device Agent](https://github.com/zyvorai/zyvor-device-agent)** | Hardware discovery, health and local diagnostics; reaches Yard through the Device Agent gateway |
| **[Nodra](https://github.com/zyvorai/nodra)** | Edge runtime that interprets protocols; the Nodra connector pulls decoded telemetry and twins into Yard |
| **[Fleet](https://github.com/zyvorai/zyvorai-fleet)** | Owns desired state; the Fleet connector shows lifecycle, rollout and OTA-device progress |
| **[Zyvor OTA](https://github.com/zyvorai/ota)** | Signed device updates; the OTA connector lists campaigns while execution stays in OTA |
