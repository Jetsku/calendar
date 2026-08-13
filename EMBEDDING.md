# SIK Orientation Week calendar — IT handoff

This package exposes these stable public resources:

- `/` — the responsive calendar module with an Exchange / Master’s toggle.
- `/orientation-week-2026.ics?audience=exchange` — the live Exchange calendar feed.
- `/orientation-week-2026.ics?audience=master` — the live Master’s calendar feed.

## Recommended embed

Place these two lines immediately after the **Freshman groups and ISOs** section.

```html
<div id="sik-orientation-calendar"></div>
<script async src="https://sik-orientation-2026.jereoino-03.chatgpt.site/embed.js"></script>
```

The script creates an accessible, full-width iframe and automatically keeps its height in sync with the calendar at desktop and mobile widths. The iframe isolates the module from the existing site's styled-components CSS.

The generated iframe uses `referrerpolicy="strict-origin"` and grants only clipboard access, which is needed by the **Copy calendar URL** button. Resize messages are accepted only from the deployed calendar origin and its exact iframe window.

If the site's Content Security Policy is restrictive, allow the calendar host in both `script-src` and `frame-src`.

## No-script fallback

```html
<iframe
  src="https://sik-orientation-2026.jereoino-03.chatgpt.site/"
  title="SIK Orientation Week 2026 schedule"
  loading="lazy"
  style="display:block;width:100%;height:1400px;border:0"
></iframe>
```

The fallback is functional but cannot resize itself automatically.

## Calendar subscription URLs

The buttons in the calendar automatically use the schedule selected in the toggle. If a student needs the URL directly, use the matching link:

```text
Exchange:
https://sik-orientation-2026.jereoino-03.chatgpt.site/orientation-week-2026.ics?audience=exchange

Master’s:
https://sik-orientation-2026.jereoino-03.chatgpt.site/orientation-week-2026.ics?audience=master
```

The old URL without an `audience` parameter continues to serve the Exchange schedule.

Importing or downloading an `.ics` file creates a one-time snapshot. Subscribing to the HTTPS URL is what enables later updates. Calendar apps decide how often they refresh remote feeds.

## Updating the schedule

All visible event data and calendar-feed data come from one file:

```text
app/schedule.ts
```

For an update:

1. Edit the event once in the appropriate list inside `scheduleByAudience`. Keep its existing `id` unchanged so calendar apps recognize the event.
2. Increment `scheduleMeta.calendarSequence`.
3. Set `scheduleMeta.lastModifiedUtc` to the current UTC time in `YYYYMMDDTHHMMSSZ` format.
4. Redeploy to the same public host.

The module and both subscription feeds will then contain the same updated data. Keep the host and `/orientation-week-2026.ics` path stable for existing subscribers.

If SIK later self-hosts this package or gives it a guild-controlled subdomain, replace the host in the snippets above before launch. Once students have subscribed, keep that chosen feed URL permanent.
