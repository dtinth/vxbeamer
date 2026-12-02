# Eval socket

The {index}`eval socket <single: /asr/eval>` lives at `/asr/eval`. It transcribes audio **without creating a message**.

The web app uses it to replay a saved recording through several model configurations, side by side. Then the user can compare them and pick a winner.

It takes the same audio as the {doc}`recording socket <recording>`. It differs in two ways:

- Nothing is stored.
- The results come back on the same socket. That's because they have nowhere else to go.

## Opening the socket

```
wss://<server>/asr/eval?access_token=<token>&configuration=<id>
```

- `access_token` and `configuration` work as they do on `/ws`.
- There's no `reference_id` or `client_id`.
- To compare several configurations, open one socket for each.

`GET /asr/configurations` lists what a client can choose from:

```json
{
  "primaryConfigurationId": "qwen/qwen3-asr-flash-realtime-2026-02-10",
  "configurations": [
    {
      "id": "qwen/qwen3-asr-flash-realtime-2026-02-10",
      "label": "…",
      "providerId": "qwen",
      "model": "qwen3-asr-flash-realtime-2026-02-10",
      "postProcessing": [],
      "supportsFastDump": false,
      "configured": true
    }
  ]
}
```

- `primaryConfigurationId` is the one recordings use by default.
  - So it's also the one a winner would replace.
- An entry with `configured: false` is missing a credential on the server.
  - Its socket would close straight away.
  - So leave it out of a comparison.

## Messages

The client sends exactly what it sends on `/ws`, paced the same way:

- PCM binary frames
- a `{ "type": "stop" }` text frame

The server sends JSON text frames:

`{ "type": "ready", "configurationId": "…" }`
: The vendor session is open. Wait for this before you send audio.

`{ "type": "partial", "text": "…" }`
: The transcript so far. Each one replaces the last.

`{ "type": "final", "text": "…" }`
: Finished text.

`{ "type": "usage", "records": [ … ] }`
: What the vendor billed for.
It uses the same `{ sku, unitPrice, quantity }` shape as a message's `usage`.

`{ "type": "end" }`
: The transcript is complete. Then the socket closes with `1000`.

`{ "type": "error", "message": "…" }`
: The session failed. Then the socket closes with `1011`.
After an idle timeout, it closes with `1008` instead.
The full error is in this frame because a close reason is limited to 123 bytes.

Some things work just like on `/ws`:

- If the server won't serve a configuration, the socket closes before `ready`.
  - It closes with `1008`.
  - For a missing credential, it closes with `1011`.
- If a session gets no audio for `WS_IDLE_TIMEOUT_MS`, it's closed.

## Picking a winner

The server forgets an eval run as soon as its socket closes.

To make one configuration's transcript the message's answer, the client sends it back with `POST /messages/:id/winner`. See {doc}`messages`.

```{seealso}
- {doc}`recording`
- {doc}`../models/configurations`
```
