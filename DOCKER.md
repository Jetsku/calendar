# Docker deployment

The image contains the complete static calendar, both linked `.ics` feeds, and the embed helper. It listens on port `8080` and does not need a database, volume, or environment variables.

## Build and test locally

```bash
docker build -t jetsku/calendar:latest .
docker run --rm -p 8080:8080 jetsku/calendar:latest
```

Open `http://localhost:8080`. The container health endpoint is `http://localhost:8080/healthz`.

## Upload to Docker Hub

```bash
docker login
docker push jetsku/calendar:latest
```

To build and upload both common server architectures in one command, use Docker Buildx instead:

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t jetsku/calendar:latest \
  --push .
```

## Automatic publishing

The included `.github/workflows/publish-docker.yml` workflow publishes these images after every push to `main` or `master`:

```text
jetsku/calendar:latest
jetsku/calendar:sha-<git commit>
```

One-time GitHub setup:

1. Create a Docker Hub personal access token with Read & Write permission.
2. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
3. Create a repository secret named `DOCKERHUB_TOKEN` and paste the token as its value.
4. Push to `main` or `master`, or run **Publish Docker image** manually from the Actions tab.

The Docker Hub password is never stored in the repository.

Optionally publish a dated image manually:

```bash
docker tag jetsku/calendar:latest jetsku/calendar:2026-08-13
docker push jetsku/calendar:2026-08-13
```

## Run on the SIK server

```bash
docker pull jetsku/calendar:latest
docker run -d \
  --name sik-orientation-calendar \
  --restart unless-stopped \
  -p 127.0.0.1:8080:8080 \
  jetsku/calendar:latest
```

The IT department should route a permanent HTTPS hostname, preferably `orientation.sahkoinsinoorikilta.fi`, to `http://127.0.0.1:8080`. Keep that hostname unchanged after students subscribe to the calendars.

The two linked feeds will then be:

```text
https://orientation.sahkoinsinoorikilta.fi/orientation-week-2026-exchange.ics
https://orientation.sahkoinsinoorikilta.fi/orientation-week-2026-master.ics
```

Embed the calendar on the main SIK page with:

```html
<div id="sik-orientation-calendar"></div>
<script async src="https://orientation.sahkoinsinoorikilta.fi/embed.js"></script>
```

If a different hostname is used, change it in the three URLs above. The calendar interface itself automatically uses the hostname from which the container is served.

## Publish schedule updates

Edit `app/schedule.ts`, increment `calendarSequence`, update `lastModifiedUtc`, then build and push a new image tag. The server can replace the running container with the new image. As long as the public hostname and feed filenames stay unchanged, subscribed calendar apps will receive the updates.
