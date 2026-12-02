# vxbeamer backend

The vxbeamer server: a Node.js server built with Hono. It receives PCM audio over a WebSocket, transcribes it with [`vxasr`](../../packages/vxasr), and streams the transcripts to clients over SSE. It is distributed as the Docker image `ghcr.io/dtinth/vxbeamer`.

How to run one, and the protocol it speaks, are in the [documentation](https://docs.dt.in.th/vxbeamer/).

## Development

From the repository root:

```bash
vp install
vp run dev:backend
```

The server needs a vendor key for the default configuration (`DASHSCOPE_API_KEY`), or `ASR_PROVIDER=mock`, which needs none. To sign a client in, it needs an OIDC provider or `API_KEYS`. `OIDC_SECRET` falls back to `local-dev-secret`, which is only fit for local development. Run the [website](../website) alongside it and pair it with the backend.
