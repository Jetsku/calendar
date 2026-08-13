import { GET as getCalendar } from "../orientation-week-2026.ics/route";

export function GET(request: Request) {
  const url = new URL(request.url);
  url.pathname = "/orientation-week-2026.ics";
  url.searchParams.set("audience", "exchange");
  return getCalendar(new Request(url, request));
}
