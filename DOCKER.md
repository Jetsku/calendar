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

## Run on the SIK server with Docker Compose

Download `compose.yaml` from the repository into its own directory and start it:

```bash
mkdir -p /opt/sik-orientation-calendar
cd /opt/sik-orientation-calendar
curl -fsSLO https://raw.githubusercontent.com/Jetsku/calendar/master/compose.yaml
docker compose pull
docker compose up -d
docker compose ps
curl --fail http://127.0.0.1:8080/healthz
```

The final command should print `ok`. The service binds only to `127.0.0.1:8080`, so it is not exposed directly to the internet.

To deploy a newly published image:

```bash
cd /opt/sik-orientation-calendar
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f
```

These are also the commands the IT department can place in its update automation. Compose uses `jetsku/calendar:latest`, restarts the service after a server reboot, preserves the image health check, limits logs, runs with no Linux capabilities, and uses a read-only root filesystem.

Useful checks:

```bash
docker compose ps
docker compose logs --tail=100
curl --fail http://127.0.0.1:8080/healthz
```

The IT department should route a permanent HTTPS hostname, preferably `orientation.sahkoinsinoorikilta.fi`, to `http://127.0.0.1:8080`. Keep that hostname unchanged after students subscribe to the calendars.

Example Nginx reverse-proxy location on the host:

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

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
