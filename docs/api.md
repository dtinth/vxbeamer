# API

The backend exposes a REST + SSE + WebSocket API on port 8787 (`PORT`). All endpoints require an access token, obtained by exchanging OIDC id_tokens, API keys or a pairing code, except `/healthz`, `/auth/*` and the `/pair` page.

## Endpoints

| Method      | Path                   | Description                                                               |
| ----------- | ---------------------- | ------------------------------------------------------------------------- |
| `GET`       | `/healthz`             | Health check                                                              |
| `GET`       | `/auth/config`         | OIDC configuration for the frontend                                       |
| `POST`      | `/auth/session`        | Exchange an OIDC `id_token` for access & refresh tokens                   |
| `POST`      | `/auth/token`          | Exchange an API key for an access token (no refresh)                      |
| `POST`      | `/auth/refresh`        | Exchange a refresh token for new access & refresh tokens                  |
| `POST`      | `/auth/pair`           | Redeem a pairing code for a session (rate-limited)                        |
| `GET`       | `/pair`                | The pairing page: signs in with OIDC and shows a pairing link and QR code |
| `POST`      | `/pair/codes`          | Mint a one-time pairing code, link and QR code                            |
| `GET`       | `/sse`                 | Server-Sent Events stream of all activity                                 |
| `GET`       | `/asr/configurations`  | List the selectable model configurations                                  |
| `GET`       | `/messages`            | List all messages (last 24 hours)                                         |
| `GET`       | `/messages/:id`        | Get a single message                                                      |
| `DELETE`    | `/messages/:id`        | Delete a message                                                          |
| `POST`      | `/messages/:id/swipe`  | Broadcast a swipe event for integrators                                   |
| `POST`      | `/messages/:id/winner` | Replace the primary answer with an eval winner's                          |
| `WebSocket` | `/ws`                  | Stream PCM audio for transcription                                        |
| `WebSocket` | `/asr/eval`            | Transcribe without storing a message, for comparing configurations        |

`POST /pair/codes` returns `{ code, link, svg, expires_in }`. `POST /auth/pair` takes `{ code }` and answers 401 for an invalid or expired code and 429 when rate-limited; see {ref}`pairing-a-client`.

## Details

The {doc}`protocol/index` section describes how the endpoints fit together, with the exact payloads:

- `/ws`: {doc}`protocol/recording`
- `/sse`: {doc}`protocol/events`
- `/messages` and the message object: {doc}`protocol/messages`
- `/asr/eval` and `/asr/configurations`: {doc}`protocol/evaluation`
- `WEBHOOK_URL`: {doc}`protocol/webhook`

Tokens are explained on the {doc}`authentication` page, and the model configurations a client can select on the {doc}`asr-configurations` page.
