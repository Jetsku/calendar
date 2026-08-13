# SIK Orientation Week calendar

A responsive calendar widget for the 24–28 August 2026 Master's and exchange student orientation week. It is designed to be embedded after the **Freshman groups and ISOs** section on `sahkoinsinoorikilta.fi`.

The project provides:

- a compact SIK-styled timetable;
- a stable live `.ics` subscription feed;
- category filters for School, Guild and KVTMK events;
- an auto-resizing iframe embed;
- one schedule data source for both the widget and the feed.

See [EMBEDDING.md](./EMBEDDING.md) for the copy-paste integration and maintenance instructions.

For Docker Hub and the ready-to-run Docker Compose server deployment, see [DOCKER.md](./DOCKER.md).

## Local development

Requirements: Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Then open `http://localhost:3000/`. The linked feeds are available at:

- `http://localhost:3000/orientation-week-2026-exchange.ics`
- `http://localhost:3000/orientation-week-2026-master.ics`

## Self-hosted release

Build the static handoff package with:

```bash
npm run build:self-hosted
```

The upload-ready folder is created at `work/self-hosted/sik-orientation-calendar`.

## Editing events

Edit only `app/schedule.ts`. When publishing a schedule change, keep existing event IDs stable, increment `calendarSequence`, and update `lastModifiedUtc`. This lets subscribed calendar apps recognize updates instead of creating duplicates.

## Validation

```bash
npm test
```
