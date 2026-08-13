const SOURCE_PAGE = "https://sahkoinsinoorikilta.fi/newStudent/forExchangers";
const SOURCE_ORIGIN = "https://sahkoinsinoorikilta.fi";
const CALENDAR_ORIGIN = "https://sik-orientation-2026.jereoino-03.chatgpt.site";
const INSERTION_HEADING = '<h3 id="isos">Freshman groups and ISOs</h3>';

const calendarEmbed = `
<div
  aria-label="Embedded SIK Orientation Week calendar preview"
  style="box-sizing:border-box;width:100%;padding:0 24px 56px;background:#fff"
>
  <div id="sik-orientation-calendar"></div>
</div>
<script async src="${CALENDAR_ORIGIN}/embed.js"></script>`;

function injectCalendar(html: string) {
  const headingIndex = html.indexOf(INSERTION_HEADING);
  if (headingIndex === -1) {
    throw new Error("The Freshman groups and ISOs section was not found.");
  }

  const sectionEnd = html.indexOf("</section>", headingIndex);
  if (sectionEnd === -1) {
    throw new Error("The end of the Freshman groups and ISOs section was not found.");
  }

  const withoutNextScripts = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<link\b[^>]*\bas=["']script["'][^>]*>/gi, "");

  const adjustedHeadingIndex = withoutNextScripts.indexOf(INSERTION_HEADING);
  const adjustedSectionEnd = withoutNextScripts.indexOf("</section>", adjustedHeadingIndex);
  const adjustedInsertionIndex = adjustedSectionEnd + "</section>".length;
  const withCalendar = `${withoutNextScripts.slice(0, adjustedInsertionIndex)}${calendarEmbed}${withoutNextScripts.slice(adjustedInsertionIndex)}`;

  return withCalendar.replace(
    /<head([^>]*)>/i,
    `<head$1><base href="${SOURCE_ORIGIN}/"><meta name="robots" content="noindex,nofollow">`,
  );
}

function errorPage(message: string) {
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIK embed preview</title></head>
  <body style="margin:0;padding:48px;font:16px/1.5 system-ui,sans-serif;color:#003447;background:#f7f8f8">
    <main style="max-width:720px;margin:auto"><h1>Preview temporarily unavailable</h1><p>${message}</p></main>
  </body>
</html>`;
}

export async function GET() {
  try {
    const sourceResponse = await fetch(SOURCE_PAGE, {
      headers: { "User-Agent": "SIK orientation calendar preview" },
    });

    if (!sourceResponse.ok) {
      throw new Error(`The SIK page returned ${sourceResponse.status}.`);
    }

    const html = injectCalendar(await sourceResponse.text());
    return new Response(html, {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=300, must-revalidate",
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The source page could not be loaded.";
    return new Response(errorPage(message), {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
}
