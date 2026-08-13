# Docker deployment

The image contains the complete static calendar, both linked `.ics` feeds, and the embed helper. It listens on port `8080` and does not need a database, volume, or environment variables.

## Build and test locally

Replace `YOUR_DOCKERHUB_USERNAME` with the Docker Hub account or organization that will own the image.

```bash
docker build -t YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026 .
docker run --rm -p 8080:8080 YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026
```

Open `http://localhost:8080`. The container health endpoint is `http://localhost:8080/healthz`.

## Upload to Docker Hub

```bash
docker login
docker push YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026
```

To build and upload both common server architectures in one command, use Docker Buildx instead:

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026 \
  --push .
```

Optionally publish the same image as `latest`:

```bash
docker tag YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026 YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:latest
docker push YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:latest
```

## Run on the SIK server

```bash
docker pull YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026
docker run -d \
  --name sik-orientation-calendar \
  --restart unless-stopped \
  -p 127.0.0.1:8080:8080 \
  YOUR_DOCKERHUB_USERNAME/sik-orientation-calendar:2026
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
