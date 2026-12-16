# Route reference

These are all the routes the server answers.

- The server listens on port 8787 by default. Set `PORT` to change it.
- Every route needs an access token, except `/`, `/healthz`, `/auth/*` and the `/pair` page. See {doc}`session`.

| Method      | Path                   | Description                                                               | Details                  |
| ----------- | ---------------------- | ------------------------------------------------------------------------- | ------------------------ |
| `GET`       | `/`                    | Redirects to `/pair`                                                      |                          |
| `GET`       | `/healthz`             | Health check                                                              |                          |
| `GET`       | `/auth/config`         | OIDC settings the `/pair` page signs in with                              |                          |
| `POST`      | `/auth/session`        | Exchange an OIDC `id_token` for access and refresh tokens                 | {doc}`session`           |
| `POST`      | `/auth/token`          | Exchange an API key for an access token (no refresh)                      | {doc}`session`           |
| `POST`      | `/auth/refresh`        | Exchange a refresh token for new access and refresh tokens                | {doc}`session`           |
| `POST`      | `/auth/pair`           | Redeem a pairing code for a session (rate-limited)                        | {doc}`session`           |
| `GET`       | `/pair`                | The pairing page: signs in with OIDC and shows a pairing link and QR code | {doc}`../server/sign-in` |
| `POST`      | `/pair/codes`          | Mint a one-time pairing code; returns `{ code, link, svg, expires_in }`   |                          |
| `GET`       | `/sse`                 | Server-Sent Events stream of the subject's messages                       | {doc}`events`            |
| `GET`       | `/asr/configurations`  | List the selectable model configurations                                  | {doc}`evaluation`        |
| `GET`       | `/messages`            | List the subject's messages                                               | {doc}`messages`          |
| `GET`       | `/messages/:id`        | Get a single message                                                      | {doc}`messages`          |
| `DELETE`    | `/messages/:id`        | Delete a message                                                          | {doc}`messages`          |
| `POST`      | `/messages/:id/swipe`  | Send a swipe event to integrations                                        | {doc}`messages`          |
| `POST`      | `/messages/:id/winner` | Replace the answer with an eval winner's                                  | {doc}`messages`          |
| `WebSocket` | `/ws`                  | Stream PCM audio for transcription                                        | {doc}`recording`         |
| `WebSocket` | `/asr/eval`            | Transcribe without storing a message, for comparing configurations        | {doc}`evaluation`        |

Every route answers cross-origin requests from any origin.
