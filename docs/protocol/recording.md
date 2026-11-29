# Recording socket

The {index}`recording socket <single: /ws>` is a WebSocket at `/ws`. A client opens one per recording, streams PCM audio into it, and says when it is done. Each socket produces exactly one message in the subject's message log.

The backend sends nothing back on this socket except the close frame. The transcript, as it forms, arrives on the {doc}`event stream <events>`.

## Opening the socket

```
wss://<backend>/ws?access_token=<token>&reference_id=<id>
```

Query parameters:

`access_token` (required)
: An access token; see {doc}`../authentication`. Browsers cannot set headers on a WebSocket, so the token goes in the query string. An `Authorization: Bearer` header also works for clients that can send one. Without a valid token the upgrade is refused with HTTP `401`.

`reference_id` (recommended)
: An id the client makes up for this recording. It is stored on the message as `referenceId`, and it is how the client finds its own message on the event stream. The backend does not check it for uniqueness. Reuse the same id to send the same recording again, for example after a failed attempt, so the new transcript can be matched to the client's existing record.

`configuration` (optional)
: The {doc}`model configuration <../asr-configurations>` to transcribe with. Omit it, or leave it empty, to use the server's default. `GET /asr/configurations` lists the ones this server serves.

`client_id` (optional)
: An id the client makes up once per launch and sends with every recording. A provider that supports it (currently `qwen-omni`) keeps its vendor connection open between recordings from the same client, so the next recording starts faster. It is scoped to the subject, so two accounts never share a connection.

## Sending audio

Send audio as **binary frames** of raw PCM:

- 16 kHz sample rate
- 16-bit signed integers, little-endian
- mono

Frames can be any size; the backend passes them on as they come. Send them **at the pace they are recorded**. Live capture does this naturally. A client replaying a saved recording should send about 100 ms of audio (3,200 bytes) every 100 ms. Vendors expect a live-like send interval, and some misbehave or hang when fed faster than realtime. A configuration whose `supportsFastDump` is `true` in `GET /asr/configurations` is known to accept faster input.

## Ending the recording

When the recording is over, send one **text frame**:

```json
{ "type": "stop" }
```

The backend tells the vendor to finish. When the final transcript is in, the message becomes `done` and the backend closes the socket with code `1000`. Other text frames, and a second `stop`, are ignored.

The client does not have to wait for that close. If the socket closes without a `stop` (the user navigated away, or the network dropped), the backend treats the close as a `stop` and still finishes the transcript. The message completes on the event stream either way. If the vendor does not respond within the idle timeout after the client has gone, the message is marked as an error with `Client disconnected before the vendor responded`.

## How a recording ends

| Close               | When                                                                      | The message                        |
| ------------------- | ------------------------------------------------------------------------- | ---------------------------------- |
| `1000` done         | The vendor finished the transcript                                        | `done`                             |
| `1011` ASR error    | The vendor failed                                                         | `error`, with the vendor's error   |
| `1008` idle timeout | No audio for `WS_IDLE_TIMEOUT_MS` (60 seconds by default) before a `stop` | `error`, saying how long it waited |
| `1008`              | `configuration` names something this server does not serve                | None is created                    |
| `1011`              | The server is missing a credential the configuration needs                | None is created                    |

When a configuration is refused, the close reason says why.

The idle timeout exists because vendors cap how many sessions an account can hold open: a socket that stops sending audio without saying `stop` would otherwise keep one of those slots forever. Set `WS_IDLE_TIMEOUT_MS` to `0` to turn it off; see {doc}`../configuration`.

A close code tells the recording client how its own socket ended. The full outcome, including any error text longer than a close reason can carry, is on the message itself, which every client sees on the event stream.

```{seealso}
- {doc}`events`, where the transcript arrives
- {doc}`messages`, for the message's fields
- {doc}`evaluation`, the same audio protocol without a stored message
```
