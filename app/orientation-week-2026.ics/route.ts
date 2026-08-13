import {
  audienceNames,
  categoryNames,
  scheduleByAudience,
  scheduleMeta,
  type Audience,
} from "../schedule";

const timeZoneLines = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Helsinki",
  "X-LIC-LOCATION:Europe/Helsinki",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0300",
  "TZNAME:EEST",
  "DTSTART:19700329T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0300",
  "TZOFFSETTO:+0200",
  "TZNAME:EET",
  "DTSTART:19701025T040000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

function toIcsDate(date: string, time: string) {
  return `${date.replaceAll("-", "")}T${time.replace(":", "")}00`;
}

function escapeIcs(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}

function foldIcsLine(line: string) {
  if (line.length <= 73) return line;
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 73) {
    parts.push(rest.slice(0, 73));
    rest = ` ${rest.slice(73)}`;
  }
  parts.push(rest);
  return parts.join("\r\n");
}

function getAudience(request: Request): Audience {
  return new URL(request.url).searchParams.get("audience") === "master"
    ? "master"
    : "exchange";
}

export async function GET(request: Request) {
  const audience = getAudience(request);
  const audienceName = audienceNames[audience];
  const events = scheduleByAudience[audience];

  const eventLines = events.flatMap((event) => {
    const descriptionParts = [
      event.openEnded
        ? "The source schedule lists this event as open-ended. The calendar end time is an estimate; check the latest details with your ISOs."
        : `${scheduleMeta.title} for ${audienceName}.`,
      event.note,
    ].filter(Boolean);

    return [
      "BEGIN:VEVENT",
      `UID:${event.id}-${audience}-2026@sik-orientation.local`,
      `DTSTAMP:${scheduleMeta.lastModifiedUtc}`,
      `LAST-MODIFIED:${scheduleMeta.lastModifiedUtc}`,
      `SEQUENCE:${scheduleMeta.calendarSequence}`,
      `DTSTART;TZID=${scheduleMeta.timeZone}:${toIcsDate(event.date, event.start)}`,
      `DTEND;TZID=${scheduleMeta.timeZone}:${toIcsDate(event.date, event.calendarEnd)}`,
      `SUMMARY:${escapeIcs(event.title)}`,
      `DESCRIPTION:${escapeIcs(descriptionParts.join("\n\n"))}`,
      `CATEGORIES:${categoryNames[event.category].toUpperCase()}`,
      ...(event.location ? [`LOCATION:${escapeIcs(event.location)}`] : []),
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      "END:VEVENT",
    ];
  });

  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SIK Orientation Week//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${scheduleMeta.title} — ${audienceName}`,
    `X-WR-TIMEZONE:${scheduleMeta.timeZone}`,
    `X-WR-CALDESC:Live schedule for ${audienceName}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
    ...timeZoneLines,
    ...eventLines,
    "END:VCALENDAR",
    "",
  ]
    .map(foldIcsLine)
    .join("\r\n");

  return new Response(calendar, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=300, must-revalidate",
      "Content-Disposition": `inline; filename="${audience}-${scheduleMeta.calendarFileName}"`,
      "Content-Type": "text/calendar; charset=utf-8",
    },
  });
}
