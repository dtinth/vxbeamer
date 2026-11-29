(deployment)=

# Running a server

The vxbeamer server (the backend) is what does the work: it receives audio from your devices, sends it to a speech-recognition vendor, and streams the transcripts back to every device you have signed in. There is no public instance. To use vxbeamer you need access to someone's server, or you run your own as described here.

Once it runs, you pair the web app with it, and with any other client you use; nothing else needs to be installed.

## What you need

- **A speech-recognition vendor key.** The default model is Qwen3-ASR-Flash Realtime, which needs an Alibaba Cloud Model Studio key (`DASHSCOPE_API_KEY`). Others are listed in {doc}`models`. To try the server without any vendor, set `ASR_PROVIDER=mock`, which replays a fixed transcript.
- **A way to sign in.** An OIDC identity provider for people, and optionally API keys for scripts. See {doc}`sign-in`.
- **Somewhere to run a Docker container**, reachable over HTTPS. The web app is served over HTTPS, and browsers do not let an HTTPS page talk to a plain-HTTP server.

## Quick start

The server is distributed as a Docker image, `ghcr.io/dtinth/vxbeamer`:

```yaml
services:
  backend:
    image: ghcr.io/dtinth/vxbeamer:latest
    pull_policy: always
    restart: unless-stopped
    expose:
      - 8787
    environment:
      - DASHSCOPE_API_KEY
      - OIDC_DISCOVERY_URL
      - OIDC_CLIENT_ID
      - OIDC_SECRET
      - API_KEYS
```

Put it behind a reverse proxy that terminates HTTPS and forwards WebSocket upgrades. Then:

1. Set `OIDC_SECRET` to a long random string. It signs every session; the default, `local-dev-secret`, is only fit for local development.
2. Point `OIDC_DISCOVERY_URL` and `OIDC_CLIENT_ID` at your identity provider, and register `https://<your-server>/pair` with it as a redirect URI (see {doc}`sign-in`).
3. Check `https://<your-server>/healthz` answers `{"ok":true}`.
4. Open `https://<your-server>/pair` and sign in, then pair the web app with the link it shows; see {doc}`../use/index`.

Every setting is an environment variable; the full list is on the {doc}`configuration` page.

```{toctree}
:hidden:
:maxdepth: 2

sign-in
models
configuration
operating
```
