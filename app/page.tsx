"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  audienceNames,
  categoryNames,
  scheduleByAudience,
  scheduleDays,
  type Audience,
  type Category,
  type ScheduleEvent,
} from "./schedule";

const filters: Array<{ key: "all" | Category; label: string }> = [
  { key: "all", label: "All events" },
  { key: "school", label: "School" },
  { key: "guild", label: "Guild" },
  { key: "kvtmk", label: "KVTMK" },
];

const CALENDAR_END_MINUTES = 18 * 60;
const CALENDAR_START_BY_AUDIENCE: Record<Audience, number> = {
  exchange: 10 * 60,
  master: 8 * 60,
};
const HOUR_HEIGHT_BY_AUDIENCE: Record<Audience, number> = {
  exchange: 104,
  master: 88,
};
const EVENING_EXTENSION_HEIGHT = 110;

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours * 60) + minutes;
}

function getEventPosition(start: string, end: string, calendarStartMinutes: number, hourHeight: number) {
  const startMinutes = Math.max(toMinutes(start), calendarStartMinutes);
  const rawEndMinutes = toMinutes(end);
  const endMinutes = Math.min(rawEndMinutes, CALENDAR_END_MINUTES);
  const top = ((startMinutes - calendarStartMinutes) / 60) * hourHeight;
  const gridHeight = Math.max(((endMinutes - startMinutes) / 60) * hourHeight, 38);
  const height = gridHeight + (rawEndMinutes > CALENDAR_END_MINUTES ? EVENING_EXTENSION_HEIGHT : 0);

  return {
    top: `${top}px`,
    height: `${height}px`,
  } as CSSProperties;
}

function getDurationClass(start: string, end: string) {
  if (toMinutes(end) > CALENDAR_END_MINUTES) return "event-long";
  const visibleMinutes = Math.min(toMinutes(end), CALENDAR_END_MINUTES) - toMinutes(start);
  if (visibleMinutes <= 30) return "event-compact";
  if (visibleMinutes < 90) return "event-short";
  return "event-long";
}

type EventLane = { lane: number; laneCount: number };

function getEventLanes(events: ScheduleEvent[]) {
  const sortedEvents = [...events].sort(
    (a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(a.calendarEnd) - toMinutes(b.calendarEnd),
  );
  const result = new Map<string, EventLane>();
  let cluster: ScheduleEvent[] = [];
  let clusterEnd = -1;

  function placeCluster() {
    if (cluster.length === 0) return;

    const laneEnds: number[] = [];
    const placements = cluster.map((event) => {
      const start = toMinutes(event.start);
      let lane = laneEnds.findIndex((end) => end <= start);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = toMinutes(event.calendarEnd);
      return { event, lane };
    });

    placements.forEach(({ event, lane }) => {
      result.set(event.id, { lane, laneCount: laneEnds.length });
    });
  }

  sortedEvents.forEach((event) => {
    const start = toMinutes(event.start);
    if (cluster.length > 0 && start >= clusterEnd) {
      placeCluster();
      cluster = [];
      clusterEnd = -1;
    }
    cluster.push(event);
    clusterEnd = Math.max(clusterEnd, toMinutes(event.calendarEnd));
  });
  placeCluster();

  return result;
}

function getEventStyle(event: ScheduleEvent, lane: EventLane | undefined, calendarStartMinutes: number, hourHeight: number) {
  const style = getEventPosition(event.start, event.calendarEnd, calendarStartMinutes, hourHeight);
  if (!lane || lane.laneCount === 1) return style;

  const width = 100 / lane.laneCount;
  return {
    ...style,
    left: `calc(${lane.lane * width}% + 4px)`,
    right: `calc(${(lane.laneCount - lane.lane - 1) * width}% + 4px)`,
  } as CSSProperties;
}

export default function Home() {
  const [audience, setAudience] = useState<Audience>("exchange");
  const [activeCategory, setActiveCategory] = useState<"all" | Category>("all");
  const [copyLabel, setCopyLabel] = useState("Copy calendar URL");

  const visibleEvents = useMemo(
    () => activeCategory === "all"
      ? scheduleByAudience[audience]
      : scheduleByAudience[audience].filter((event) => event.category === activeCategory),
    [activeCategory, audience],
  );

  const calendarStartMinutes = CALENDAR_START_BY_AUDIENCE[audience];
  const hourHeight = HOUR_HEIGHT_BY_AUDIENCE[audience];
  const calendarStartHour = calendarStartMinutes / 60;
  const calendarHours = (CALENDAR_END_MINUTES - calendarStartMinutes) / 60;
  const hourLabels = Array.from({ length: calendarHours + 1 }, (_, index) => calendarStartHour + index);

  const calendarPath = `/orientation-week-2026.ics?audience=${audience}`;

  useEffect(() => {
    const requestedAudience = new URLSearchParams(window.location.search).get("audience");
    if (requestedAudience === "master" || requestedAudience === "exchange") {
      setAudience(requestedAudience);
    }
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-calendar-root]");
    if (!root) return;

    const parentOrigins = new Set([
      "https://sahkoinsinoorikilta.fi",
      "https://www.sahkoinsinoorikilta.fi",
    ]);

    try {
      if (document.referrer) parentOrigins.add(new URL(document.referrer).origin);
    } catch {
      // The two official parent origins above remain available.
    }

    const sendHeight = () => {
      const message = {
        type: "sik-orientation-calendar:resize",
        version: 1,
        height: Math.ceil(root.getBoundingClientRect().height),
      };

      parentOrigins.forEach((origin) => window.parent.postMessage(message, origin));
    };

    sendHeight();
    const observer = new ResizeObserver(sendHeight);
    observer.observe(root);
    window.addEventListener("load", sendHeight);
    document.fonts?.ready.then(sendHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", sendHeight);
    };
  }, []);

  async function copyCalendarUrl() {
    const url = `${window.location.origin}${calendarPath}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopyLabel("URL copied");
      window.setTimeout(() => setCopyLabel("Copy calendar URL"), 2200);
    } catch {
      window.prompt("Copy this calendar subscription URL:", url);
    }
  }

  function subscribeToCalendar() {
    window.location.href = `webcal://${window.location.host}${calendarPath}`;
  }

  function selectAudience(nextAudience: Audience) {
    setAudience(nextAudience);
    setCopyLabel("Copy calendar URL");

    const url = new URL(window.location.href);
    url.searchParams.set("audience", nextAudience);
    window.history.replaceState({}, "", url);
  }

  return (
    <main className="embed-page">
      <section className="calendar-module" data-calendar-root aria-labelledby="calendar-title">
        <header className="module-header">
          <div className="module-title">
            <p className="eyebrow">{audienceNames[audience]}</p>
            <h1 id="calendar-title">Orientation week <span>2026</span></h1>
          </div>

          <div className="audience-toggle" role="group" aria-label="Choose student programme">
            <button
              type="button"
              aria-pressed={audience === "exchange"}
              onClick={() => selectAudience("exchange")}
            >
              Exchange
            </button>
            <button
              type="button"
              aria-pressed={audience === "master"}
              onClick={() => selectAudience("master")}
            >
              Master&apos;s
            </button>
          </div>

          <div className="date-lockup" aria-label="24 to 28 August 2026">
            <strong>24—28</strong>
            <span>August · Otaniemi</span>
          </div>
        </header>

        <section className="subscribe-bar" aria-label="Calendar subscription">
          <div className="subscribe-copy">
            <strong>Keep your {audience === "master" ? "Master’s" : "Exchange"} schedule up to date</strong>
            <span>The selected programme controls which calendar you subscribe to.</span>
          </div>
          <div className="subscribe-actions">
            <button className="action action-primary" type="button" onClick={subscribeToCalendar}>
              Subscribe <span aria-hidden="true">↗</span>
            </button>
            <button className="action action-secondary" type="button" onClick={copyCalendarUrl}>
              {copyLabel}
            </button>
            <a className="snapshot-link" href={calendarPath} download>
              One-time .ics ↓
            </a>
          </div>
        </section>

        <div className="calendar-toolbar">
          <div className="filters" aria-label="Filter events by organiser">
            {filters.map((filter) => (
              <button
                key={filter.key}
                className={`filter filter-${filter.key}`}
                type="button"
                aria-pressed={activeCategory === filter.key}
                onClick={() => setActiveCategory(filter.key)}
              >
                <span aria-hidden="true" />
                {filter.label}
              </button>
            ))}
          </div>
          <p className="event-count" aria-live="polite">
            {visibleEvents.length} {visibleEvents.length === 1 ? "event" : "events"}
          </p>
        </div>

        <div className="calendar-scroll" tabIndex={0} aria-label={`Scrollable weekly calendar from ${calendarStartHour} AM to 6 PM`}>
          <div
            className="week-calendar"
            style={{
              "--hour-height": `${hourHeight}px`,
              "--calendar-hours": calendarHours,
            } as CSSProperties}
          >
            <div className="time-corner" aria-hidden="true">
              <span>Helsinki</span>
            </div>

            {scheduleDays.map((day, dayIndex) => (
              <header className={`day-header ${dayIndex === scheduleDays.length - 1 ? "day-header-last" : ""}`} key={day.key}>
                <p>{day.short}</p>
                <h2 id={`${day.key}-heading`}>{day.date}<span>.8.</span></h2>
              </header>
            ))}

            <div className="time-axis" aria-hidden="true">
              {hourLabels.map((hour) => (
                <span
                  className={`time-label ${hour === calendarStartHour ? "time-label-first" : ""} ${hour === 18 ? "time-label-last" : ""}`}
                  key={hour}
                  style={{ top: `${(hour - calendarStartHour) * hourHeight}px` }}
                >
                  {String(hour).padStart(2, "0")}:00
                </span>
              ))}
            </div>

            {scheduleDays.map((day, dayIndex) => {
              const dayEvents = visibleEvents.filter(
                (event) => event.day === day.key && toMinutes(event.start) < CALENDAR_END_MINUTES,
              );
              const eventLanes = getEventLanes(dayEvents);

              return (
                <section
                  className={`day-track ${dayIndex === scheduleDays.length - 1 ? "day-track-last" : ""}`}
                  key={`${day.key}-track`}
                  aria-labelledby={`${day.key}-heading`}
                >
                  {dayEvents.map((event) => {
                    const continuesPastGrid = toMinutes(event.calendarEnd) > CALENDAR_END_MINUTES;
                    const eventLane = eventLanes.get(event.id);
                    return (
                      <article
                        className={`event-card event-${event.category} ${getDurationClass(event.start, event.calendarEnd)} ${event.showLocation ? "event-show-location" : ""} ${event.showFullTitle ? "event-show-full-title" : ""} ${eventLane && eventLane.laneCount > 1 ? "event-overlap" : ""} ${continuesPastGrid ? "event-continues" : ""}`}
                        id={`${audience}-${event.id}`}
                        key={event.id}
                        style={getEventStyle(event, eventLane, calendarStartMinutes, hourHeight)}
                        aria-label={`${event.timeLabel}, ${event.title}${event.location ? `, ${event.location}` : ""}${event.note ? `, ${event.note}` : ""}`}
                      >
                        <div className="event-topline">
                          <time dateTime={`${event.date}T${event.start}`}>{event.timeLabel}</time>
                          <span className="category">{categoryNames[event.category]}</span>
                        </div>
                        <h3>{event.title}</h3>
                        {event.location && (
                          <p className="location"><span>At</span>{event.location}</p>
                        )}
                        {event.note && <p className="event-note">{event.note}</p>}
                        {continuesPastGrid && <p className="continues-marker">Continues after 18:00 ↓</p>}
                      </article>
                    );
                  })}
                </section>
              );
            })}

            <div className="evening-label">
              <strong>18:00+</strong>
              <span>Evening</span>
            </div>

            {scheduleDays.map((day) => {
              const eveningEvents = visibleEvents.filter(
                (event) => event.day === day.key && toMinutes(event.start) >= CALENDAR_END_MINUTES,
              );

              return (
                <section className="evening-cell" key={`${day.key}-evening`} aria-label={`${day.full} evening events`}>
                  {eveningEvents.map((event) => (
                    <article className={`evening-event event-${event.category}`} key={event.id}>
                      <time dateTime={`${event.date}T${event.start}`}>{event.timeLabel}</time>
                      <h3>{event.title}</h3>
                      {event.location && <p>{event.location}</p>}
                      {event.note && <p className="event-note">{event.note}</p>}
                    </article>
                  ))}
                </section>
              );
            })}
          </div>
        </div>

        <footer className="module-footer">
          <div className="legend" aria-label="Event category legend">
            <span className="legend-school">School</span>
            <span className="legend-guild">Guild</span>
            <span className="legend-kvtmk">KVTMK</span>
          </div>
          <p>
            The shared {String(calendarStartHour).padStart(2, "0")}:00–18:00 axis keeps equal times aligned across every day.
            Open-ended evening events continue below the grid. Times use Europe/Helsinki.
          </p>
        </footer>
      </section>
    </main>
  );
}
