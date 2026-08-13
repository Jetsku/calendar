import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function request(pathname) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function calendarEvent(calendar, summary) {
  const unfolded = calendar.replaceAll("\r\n ", "");
  return unfolded
    .split("BEGIN:VEVENT")
    .find((event) => event.includes(`SUMMARY:${summary}`)) ?? "";
}

test("server-renders the embeddable calendar", async () => {
  const response = await request("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(
    response.headers.get("content-security-policy") ?? "",
    /frame-ancestors.*sahkoinsinoorikilta\.fi/i,
  );

  const html = await response.text();
  assert.match(html, /Orientation week/);
  assert.match(html, /Exchange/);
  assert.match(html, /Master(?:'|&#x27;)s/i);
  assert.match(html, /Choose student programme/i);
  assert.match(html, /Subscribe/);
  assert.match(html, /24(?:—|&mdash;)28/);
  assert.match(html, /10:00/);
  assert.match(html, /18:00/);
  assert.match(html, /Scrollable weekly calendar from 10 AM to 6 PM/);
});

test("serves the exchange calendar by default", async () => {
  const response = await request("/orientation-week-2026.ics");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/calendar\b/i);
  assert.match(response.headers.get("content-disposition") ?? "", /^inline;/i);
  assert.match(response.headers.get("cache-control") ?? "", /max-age=300/);

  const calendar = await response.text();
  assert.match(calendar, /BEGIN:VCALENDAR/);
  assert.match(calendar, /X-WR-CALNAME:SIK Orientation Week 2026.*Exchange students/);
  assert.match(calendar, /TZID:Europe\/Helsinki/);
  assert.match(calendar, /REFRESH-INTERVAL;VALUE=DURATION:PT6H/);
  assert.match(calendar, /DTSTART;TZID=Europe\/Helsinki:20260825T161500/);
  assert.match(calendar, /DTEND;TZID=Europe\/Helsinki:20260825T171500/);
  assert.match(calendarEvent(calendar, "Lunch with ISOs (paid)"), /DTSTART.*T120000[\s\S]*DTEND.*T140000/);
  assert.match(calendarEvent(calendar, "fRecycling Market"), /DTSTART.*T133000[\s\S]*DTEND.*T140000/);
  assert.match(calendarEvent(calendar, "Final Project (for 4 fuksis only)"), /DTSTART.*T140000[\s\S]*DTEND.*T143000/);
  assert.match(calendarEvent(calendar, "Student Guilds in ELEC"), /DTSTART.*T144500[\s\S]*DTEND.*T160000[\s\S]*LOCATION:TU2/);
  assert.match(calendarEvent(calendar, "Studies"), /LOCATION:U2\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Teekkari Life Lecture"), /LOCATION:Hall A\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "SIKnik"), /DTSTART.*T171500/);
  assert.match(calendarEvent(calendar, "Settling in Finland"), /LOCATION:A-Hall\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Finnish way of living"), /DTSTART.*T134500[\s\S]*DTEND.*T151500/);
  assert.match(calendarEvent(calendar, "How to make the most of your exchange"), /LOCATION:U2\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Friendling"), /LOCATION:U2\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Lunch break"), /DTSTART.*T120000[\s\S]*DTEND.*T143000/);
  assert.match(calendarEvent(calendar, "Welcome Fair"), /DTSTART.*T120000[\s\S]*DTEND.*T143000[\s\S]*LOCATION:Undergraduate Centre lobby/);
  assert.match(calendarEvent(calendar, "Better student life at Aalto"), /DTSTART.*T143000[\s\S]*DTEND.*T153000[\s\S]*LOCATION:A-Hall\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Feedback session"), /LOCATION:Learning Hub/);
  assert.equal((calendar.match(/BEGIN:VEVENT/g) ?? []).length, 24);
  assert.equal((calendar.match(/UID:/g) ?? []).length, 24);
});

test("serves the separate Master's calendar from the audience URL", async () => {
  const response = await request("/orientation-week-2026.ics?audience=master");
  assert.equal(response.status, 200);

  const calendar = await response.text();
  const unfoldedCalendar = calendar.replaceAll("\r\n ", "");
  assert.match(calendar, /X-WR-CALNAME:SIK Orientation Week 2026.*Master/);
  assert.match(calendar, /Programme welcome session/);
  assert.match(unfoldedCalendar, /Not for CoDaS students/);
  assert.match(calendarEvent(calendar, "Welcome to ELEC"), /LOCATION:TU2\\, Maarintie 8/);
  assert.match(calendarEvent(calendar, "Studying at Aalto"), /MSc: 13:00–16:00 at TU2\. Joint MSc: 13:00–14:30 at AS1\./);
  assert.match(calendarEvent(calendar, "Student Guilds in ELEC"), /DTSTART.*T144500[\s\S]*DTEND.*T160000[\s\S]*LOCATION:TU2/);
  assert.match(calendarEvent(calendar, "Study plan and course registration clinic 1"), /DTSTART.*T130000[\s\S]*DTEND.*T141500/);
  assert.match(calendarEvent(calendar, "Study plan and course registration clinic 2"), /DTSTART.*T143000[\s\S]*DTEND.*T154500/);
  assert.match(calendarEvent(calendar, "Teekkari Life Lecture"), /LOCATION:Hall A\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Display your academic integrity and intelligence"), /DTSTART.*T134500[\s\S]*DTEND.*T154500[\s\S]*LOCATION:AS2/);
  assert.match(calendarEvent(calendar, "Aalto Welcome Fair"), /DTSTART.*T103000[\s\S]*DTEND.*T123000/);
  assert.match(calendarEvent(calendar, "Better student life at Aalto"), /DTSTART.*T123000[\s\S]*DTEND.*T140000[\s\S]*LOCATION:Hall A\\, Otakaari 1/);
  assert.match(calendarEvent(calendar, "Info session for Aalto BSc graduates"), /DTSTART.*T160000[\s\S]*DTEND.*T164500/);
  assert.match(calendarEvent(calendar, "Info on tuition fees and scholarships"), /DTSTART.*T120000[\s\S]*DTEND.*T124500/);
  assert.equal((calendar.match(/BEGIN:VEVENT/g) ?? []).length, 27);
  assert.equal((calendar.match(/UID:/g) ?? []).length, 27);
});

test("ships the safe auto-resizing embed helper", async () => {
  const source = await readFile(new URL("../public/embed.js", import.meta.url), "utf8");
  assert.match(source, /event\.origin !== scriptUrl\.origin/);
  assert.match(source, /event\.source !== frame\.contentWindow/);
  assert.match(source, /sik-orientation-calendar:resize/);
  assert.match(source, /clipboard-write/);
});

test("serves the SIK-site embed preview", async () => {
  const response = await request("/sik-embed-preview");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Freshman groups and ISOs/);
  assert.match(html, /sik-orientation-calendar/);
});
