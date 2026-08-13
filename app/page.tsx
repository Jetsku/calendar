"use client";

import { useEffect, useMemo, useState } from "react";
import {
  categoryNames,
  scheduleDays,
  scheduleEvents,
  type Category,
} from "./schedule";

const filters: Array<{ key: "all" | Category; label: string }> = [
  { key: "all", label: "All events" },
  { key: "school", label: "School" },
  { key: "guild", label: "Guild" },
  { key: "kvtmk", label: "KVTMK" },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<"all" | Category>("all");
  const [copyLabel, setCopyLabel] = useState("Copy calendar URL");

  const visibleEvents = useMemo(
    () => activeCategory === "all"
      ? scheduleEvents
      : scheduleEvents.filter((event) => event.category === activeCategory),
    [activeCategory],
  );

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
    const url = `${window.location.origin}/orientation-week-2026.ics`;
    try {
      await navigator.clipboard.writeText(url);
      setCopyLabel("URL copied");
      window.setTimeout(() => setCopyLabel("Copy calendar URL"), 2200);
    } catch {
      window.prompt("Copy this calendar subscription URL:", url);
    }
  }

  function subscribeToCalendar() {
    window.location.href = `webcal://${window.location.host}/orientation-week-2026.ics`;
  }

  return (
    <main className="embed-page">
      <section className="calendar-module" data-calendar-root aria-labelledby="calendar-title">
        <header className="module-header">
          <div>
            <p className="eyebrow">Master&apos;s & exchange students</p>
            <h1 id="calendar-title">Orientation week <span>2026</span></h1>
          </div>
          <div className="date-lockup" aria-label="24 to 28 August 2026">
            <strong>24—28</strong>
            <span>August · Otaniemi</span>
          </div>
        </header>

        <section className="subscribe-bar" aria-label="Calendar subscription">
          <div className="subscribe-copy">
            <strong>Keep the schedule up to date</strong>
            <span>Subscribe by URL to receive later changes in your calendar app.</span>
          </div>
          <div className="subscribe-actions">
            <button className="action action-primary" type="button" onClick={subscribeToCalendar}>
              Subscribe <span aria-hidden="true">↗</span>
            </button>
            <button className="action action-secondary" type="button" onClick={copyCalendarUrl}>
              {copyLabel}
            </button>
            <a className="snapshot-link" href="/orientation-week-2026.ics" download>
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

        <div className="schedule-grid">
          {scheduleDays.map((day) => {
            const dayEvents = visibleEvents.filter((event) => event.day === day.key);
            return (
              <section className="day-column" key={day.key} aria-labelledby={`${day.key}-heading`}>
                <header className="day-header">
                  <p>{day.short}</p>
                  <h2 id={`${day.key}-heading`}>{day.date}<span>.8.</span></h2>
                </header>
                <div className="day-events">
                  {dayEvents.length ? dayEvents.map((event) => (
                    <article className={`event-card event-${event.category}`} id={event.id} key={event.id}>
                      <div className="event-topline">
                        <time dateTime={`${event.date}T${event.start}`}>{event.timeLabel}</time>
                        <span className="category">{categoryNames[event.category]}</span>
                      </div>
                      <h3>{event.title}</h3>
                      {event.location && (
                        <p className="location"><span>At</span>{event.location}</p>
                      )}
                      {event.openEnded && <p className="open-ended">Open-ended</p>}
                    </article>
                  )) : (
                    <p className="empty-day">No events in this category.</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <footer className="module-footer">
          <div className="legend" aria-label="Event category legend">
            <span className="legend-school">School</span>
            <span className="legend-guild">Guild</span>
            <span className="legend-kvtmk">KVTMK</span>
          </div>
          <p>
            Times use Europe/Helsinki. An arrow marks an open-ended event; its calendar
            end time is approximate. Calendar apps choose their own subscription refresh interval.
          </p>
        </footer>
      </section>
    </main>
  );
}
