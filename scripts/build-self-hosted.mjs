import { createHash } from "node:crypto";
import {
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outputRoot = resolve(projectRoot, "work", "self-hosted", "sik-orientation-calendar");
const clientRoot = resolve(projectRoot, "dist", "client");
const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("self-hosted-build", String(Date.now()));

const { default: worker } = await import(workerUrl.href);

const workerEnv = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};

const workerContext = {
  waitUntil() {},
  passThroughOnException() {},
};

async function render(pathname) {
  const response = await worker.fetch(
    new Request("https://orientation.sahkoinsinoorikilta.fi" + pathname),
    workerEnv,
    workerContext,
  );

  if (!response.ok) {
    throw new Error(pathname + " returned " + response.status);
  }

  return {
    body: await response.text(),
    contentType: response.headers.get("content-type") || "",
  };
}

async function listFiles(directory, prefix = "") {
  const entries = await readdir(directory);
  const files = [];

  for (const entry of entries) {
    const absolutePath = resolve(directory, entry);
    const relativePath = prefix ? prefix + "/" + entry : entry;
    const info = await stat(absolutePath);

    if (info.isDirectory()) {
      files.push(...await listFiles(absolutePath, relativePath));
    } else if (relativePath !== "SHA256SUMS.txt") {
      files.push(relativePath);
    }
  }

  return files.sort();
}

function readme() {
  return [
    "# SIK Orientation Week 2026 - self-hosted release",
    "",
    "This folder is ready to upload to the document root of a dedicated HTTPS subdomain.",
    "",
    "Recommended address:",
    "",
    "    https://orientation.sahkoinsinoorikilta.fi/",
    "",
    "## Contents",
    "",
    "- index.html and assets/: the responsive Exchange/Master calendar widget",
    "- embed.js: creates the iframe and keeps its height synchronized",
    "- orientation-week-2026-exchange.ics: linked Exchange calendar feed",
    "- orientation-week-2026-master.ics: linked Master's calendar feed",
    "- .htaccess: Apache headers and caching rules",
    "- _headers: equivalent rules for static hosts such as Cloudflare Pages",
    "- nginx.conf.example: equivalent Nginx example",
    "- embed-snippet.html: copy-paste code for the SIK page",
    "- SHA256SUMS.txt: file integrity hashes",
    "",
    "## Installation",
    "",
    "1. Create the DNS record and HTTPS virtual host for the chosen hostname.",
    "2. Upload every file and folder in this release to that hostname's document root.",
    "3. Use .htaccess on Apache, or merge nginx.conf.example into the Nginx site configuration.",
    "4. Replace the example hostname in embed-snippet.html if another hostname is used.",
    "5. Paste the two-line embed snippet after the Freshman groups and ISOs section.",
    "6. Test both audience toggles, Subscribe, Copy calendar URL, and the two .ics URLs.",
    "",
    "## Calendar URLs",
    "",
    "Exchange:",
    "",
    "    https://orientation.sahkoinsinoorikilta.fi/orientation-week-2026-exchange.ics",
    "",
    "Master's:",
    "",
    "    https://orientation.sahkoinsinoorikilta.fi/orientation-week-2026-master.ics",
    "",
    "Students must subscribe to these HTTPS URLs. Downloading an .ics file is only a one-time snapshot.",
    "",
    "## Updating the schedule",
    "",
    "Upload the newly generated release over the existing files without changing the hostname or .ics filenames.",
    "Calendar applications poll the same URLs and receive event updates. Keep the feed URLs permanent once shared.",
    "",
    "## Parent-site security policy",
    "",
    "If sahkoinsinoorikilta.fi uses a restrictive Content Security Policy, allow the chosen orientation hostname",
    "in both script-src and frame-src. The included server examples allow the widget to be framed only by the",
    "SIK domains.",
    "",
  ].join("\n");
}

function apacheConfig() {
  return [
    "Options -Indexes",
    "AddType text/calendar .ics",
    "",
    "<IfModule mod_headers.c>",
    "  Header always set Content-Security-Policy \"frame-ancestors 'self' https://sahkoinsinoorikilta.fi https://www.sahkoinsinoorikilta.fi\"",
    "",
    "  <FilesMatch \"\\.ics$\">",
    "    Header always set Access-Control-Allow-Origin \"*\"",
    "    Header always set Cache-Control \"public, max-age=300, must-revalidate\"",
    "  </FilesMatch>",
    "",
    "  <FilesMatch \"\\.(js|css|png|jpg|jpeg|gif|svg|webp|woff|woff2)$\">",
    "    Header always set Cache-Control \"public, max-age=31536000, immutable\"",
    "  </FilesMatch>",
    "</IfModule>",
    "",
    "<IfModule mod_rewrite.c>",
    "  RewriteEngine On",
    "  RewriteCond %{REQUEST_FILENAME} !-f",
    "  RewriteCond %{REQUEST_FILENAME} !-d",
    "  RewriteRule ^ index.html [L]",
    "</IfModule>",
    "",
  ].join("\n");
}

function nginxConfig() {
  return [
    "# Merge this example into the SIK Nginx configuration.",
    "server {",
    "  listen 443 ssl http2;",
    "  server_name orientation.sahkoinsinoorikilta.fi;",
    "  root /var/www/sik-orientation-calendar;",
    "  index index.html;",
    "",
    "  add_header Content-Security-Policy \"frame-ancestors 'self' https://sahkoinsinoorikilta.fi https://www.sahkoinsinoorikilta.fi\" always;",
    "",
    "  location / {",
    "    try_files $uri $uri/ /index.html;",
    "  }",
    "",
    "  location ~* \\.ics$ {",
    "    types { text/calendar ics; }",
    "    add_header Access-Control-Allow-Origin \"*\" always;",
    "    add_header Cache-Control \"public, max-age=300, must-revalidate\" always;",
    "    try_files $uri =404;",
    "  }",
    "",
    "  location /assets/ {",
    "    expires 1y;",
    "    add_header Cache-Control \"public, max-age=31536000, immutable\";",
    "    try_files $uri =404;",
    "  }",
    "",
    "  # Add the site's existing ssl_certificate and ssl_certificate_key directives here.",
    "}",
    "",
  ].join("\n");
}

function staticHostHeaders() {
  return [
    "/*",
    "  Content-Security-Policy: frame-ancestors 'self' https://sahkoinsinoorikilta.fi https://www.sahkoinsinoorikilta.fi",
    "",
    "/orientation-week-2026-exchange.ics",
    "  Content-Type: text/calendar; charset=utf-8",
    "  Access-Control-Allow-Origin: *",
    "  Cache-Control: public, max-age=300, must-revalidate",
    "",
    "/orientation-week-2026-master.ics",
    "  Content-Type: text/calendar; charset=utf-8",
    "  Access-Control-Allow-Origin: *",
    "  Cache-Control: public, max-age=300, must-revalidate",
    "",
    "/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n");
}

function embedSnippet() {
  return [
    "<div id=\"sik-orientation-calendar\"></div>",
    "<script async src=\"https://orientation.sahkoinsinoorikilta.fi/embed.js\"></script>",
    "",
  ].join("\n");
}

await rm(outputRoot, { recursive: true, force: true });
await mkdir(dirname(outputRoot), { recursive: true });
await cp(clientRoot, outputRoot, { recursive: true });

const page = await render("/");
const exchangeCalendar = await render("/orientation-week-2026-exchange.ics");
const masterCalendar = await render("/orientation-week-2026-master.ics");

if (!page.contentType.startsWith("text/html")) {
  throw new Error("The calendar page was not rendered as HTML.");
}
if (!exchangeCalendar.contentType.startsWith("text/calendar")) {
  throw new Error("The Exchange feed was not rendered as a calendar.");
}
if (!masterCalendar.contentType.startsWith("text/calendar")) {
  throw new Error("The Master's feed was not rendered as a calendar.");
}

await writeFile(resolve(outputRoot, "index.html"), page.body, "utf8");
await writeFile(resolve(outputRoot, "404.html"), page.body, "utf8");
await writeFile(resolve(outputRoot, "orientation-week-2026-exchange.ics"), exchangeCalendar.body, "utf8");
await writeFile(resolve(outputRoot, "orientation-week-2026-master.ics"), masterCalendar.body, "utf8");
await writeFile(resolve(outputRoot, "README.md"), readme(), "utf8");
await writeFile(resolve(outputRoot, ".htaccess"), apacheConfig(), "utf8");
await writeFile(resolve(outputRoot, "_headers"), staticHostHeaders(), "utf8");
await writeFile(resolve(outputRoot, "nginx.conf.example"), nginxConfig(), "utf8");
await writeFile(resolve(outputRoot, "embed-snippet.html"), embedSnippet(), "utf8");

const releaseFiles = await listFiles(outputRoot);
const checksums = [];
for (const file of releaseFiles) {
  const contents = await readFile(resolve(outputRoot, file));
  checksums.push(createHash("sha256").update(contents).digest("hex") + "  " + file);
}
await writeFile(resolve(outputRoot, "SHA256SUMS.txt"), checksums.join("\n") + "\n", "utf8");

console.log("Created self-hosted release at " + outputRoot);
