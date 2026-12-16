(deployment)=

# Running a server

The vxbeamer server (the backend) is what does the work.

- It receives audio from your devices.
- It sends that audio to a speech-recognition vendor.
- It streams the transcripts back to every device you have signed in.

There's no public instance. To use vxbeamer, you need access to someone's server. Or you run your own, as described here.

Once it runs, you pair the web app with it, and any other client you use. Nothing else needs to be installed.

## What you need

- **A speech-recognition vendor key.**
  - The default model is Qwen3-ASR-Flash Realtime.
  - It needs an Alibaba Cloud Model Studio key (`DASHSCOPE_API_KEY`).
  - Other models are listed in {doc}`models`.
  - Want to try the server without any vendor? Set `ASR_PROVIDER=mock`. It replays a fixed transcript.
- **A way to sign in.**
  - An OIDC identity provider, for people.
  - API keys, for scripts. These are optional.
  - See {doc}`sign-in`.
- **Somewhere to run a Docker container**, reachable over HTTPS.
  - The web app is served over HTTPS.
  - Browsers don't let an HTTPS page talk to a plain-HTTP server.

## Quick start

The server comes as a Docker image, `ghcr.io/dtinth/vxbeamer`:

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

Put it behind a reverse proxy. The proxy should terminate HTTPS and forward WebSocket upgrades. Then:

1. Set `OIDC_SECRET` to a long random string.
   - It signs every session.
   - The default, `local-dev-secret`, is only fit for local development.
2. Point `OIDC_DISCOVERY_URL` and `OIDC_CLIENT_ID` at your identity provider.
   - Register `https://<your-server>/pair` with it as a redirect URI. See {doc}`sign-in`.
3. Check that `https://<your-server>/healthz` answers `{"ok":true}`.
4. Open `https://<your-server>` and sign in.
   - It redirects to the pairing page, `/pair`.
   - Then pair the web app with the link it shows. See {doc}`../use/index`.

Every setting is an environment variable. The full list is on the {doc}`configuration` page.

```{toctree}
:hidden:
:maxdepth: 2

sign-in
models
configuration
operating
```
