# Recording socket

The {index}`recording socket <single: /ws>` is a WebSocket at `/ws`. Here's how a client uses it:

- It opens one socket per recording.
- It streams PCM audio into it.
- It says when it's done.

Each socket produces exactly one message in the subject's message log.

The server sends nothing back on this socket, except the close frame. The transcript arrives on the {doc}`event stream <events>`, as it forms.

## Opening the socket

```
wss://<server>/ws?access_token=<token>&reference_id=<id>
```

Query parameters:

`access_token` (required)
: An access token. See {doc}`session`.

- Browsers can't set headers on a WebSocket, so the token goes in the query string.
- An `Authorization: Bearer` header also works, for clients that can send one.
- Without a valid token, the upgrade is refused with HTTP `401`.

`reference_id` (recommended)
: An id the client makes up for this recording.

- It's stored on the message as `referenceId`.
- It's how the client finds its own message on the event stream.
- The server doesn't check that it's unique.
- To send the same recording again, reuse the same id. For example, after a failed attempt. Then the new transcript can be matched to the client's existing record.

`configuration` (optional)
: The {doc}`model configuration <../models/configurations>` to transcribe with.

- Omit it, or leave it empty, to use the server's default.
- `GET /asr/configurations` lists the ones this server serves.

`client_id` (optional)
: An id the client makes up once per launch. It sends it with every recording.

- Some providers keep their vendor connection open between recordings from the same client. So the next recording starts faster.
- Right now, only `qwen-omni` does this.
- It's scoped to the subject. Two accounts never share a connection.

## Sending audio

Send audio as **binary frames** of raw PCM:

- 16 kHz sample rate
- 16-bit signed integers, little-endian
- mono

Frames can be any size. The server passes them on as they come.

Send them **at the pace they're recorded**.

- Live capture does this naturally.
- A client replaying a saved recording should send about 100 ms of audio (3,200 bytes) every 100 ms.
- Why? Vendors expect a live-like send interval.
  - Some misbehave or hang when fed faster than realtime.
  - A configuration whose `supportsFastDump` is `true` in `GET /asr/configurations` is known to accept faster input.

## Ending the recording

When the recording is over, send one **text frame**:

```json
{ "type": "stop" }
```

Then:

1. The server tells the vendor to finish.
2. When the final transcript is in, the message becomes `done`.
3. The server closes the socket with code `1000`.

Other text frames are ignored. So is a second `stop`.

The client doesn't have to wait for that close.

- The socket might close without a `stop`. Maybe the user navigated away, or the network dropped.
  - The server treats the close as a `stop`.
  - It still finishes the transcript.
- The message completes on the event stream either way.
- What if the vendor doesn't respond within the idle timeout, after the client has gone?
  - The message is marked as an error, with `Client disconnected before the vendor responded`.

## How a recording ends

| Close               | When                                                             | The message                        |
| ------------------- | ---------------------------------------------------------------- | ---------------------------------- |
| `1000` done         | The vendor finished the transcript                               | `done`                             |
| `1011` ASR error    | The vendor failed                                                | `error`, with the vendor's error   |
| `1008` idle timeout | No audio for `WS_IDLE_TIMEOUT_MS` (60 s default) before a `stop` | `error`, saying how long it waited |
| `1008`              | `configuration` names something this server doesn't serve        | None is created                    |
| `1011`              | The server is missing a credential the configuration needs       | None is created                    |

When a configuration is refused, the close reason says why.

Why the idle timeout?

- Vendors cap how many sessions an account can hold open.
- A socket that stops sending audio without saying `stop` would otherwise keep one of those slots forever.
- Set `WS_IDLE_TIMEOUT_MS` to `0` to turn it off. See {doc}`../server/configuration`.

A close code tells the recording client how its own socket ended. The full outcome is on the message itself.

- That includes any error text too long for a close reason.
- Every client sees the message on the event stream.

```{seealso}
- {doc}`events`, where the transcript arrives
- {doc}`messages`, for the message's fields
- {doc}`evaluation`, the same audio protocol without a stored message
```
