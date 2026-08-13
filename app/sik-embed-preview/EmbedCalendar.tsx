"use client";

import { useEffect } from "react";

export default function EmbedCalendar() {
  useEffect(() => {
    const target = document.getElementById("sik-orientation-calendar");
    if (!target) return;

    const script = document.createElement("script");
    script.src = "/embed.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      script.remove();
      target.replaceChildren();
    };
  }, []);

  return <div id="sik-orientation-calendar" />;
}
