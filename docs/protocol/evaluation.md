# Eval socket

The {index}`eval socket <single: /asr/eval>` at `/asr/eval` transcribes audio **without creating a message**. The web app uses it to replay a saved recording through several model configurations side by side, so the user can compare them and pick a winner.

It takes the same audio as the {doc}`recording socket <recording>` and differs in two ways: nothing is stored, and because the results have nowhere else to go, they come back on the same socket.

## Opening the socket

```
wss://<backend>/asr/eval?access_token=<token>&configuration=<id>
```

`access_token` and `configuration` work as they do on `/ws`. There is no `reference_id` or `client_id`. To compare several configurations, open one socket for each.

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

`primaryConfigurationId` is the one recordings use by default, and so the one a winner would replace. An entry with `configured: false` is missing a credential on the server: its socket would close straight away, so leave it out of a comparison.

## Messages

The client sends PCM binary frames and a `{ "type": "stop" }` text frame, exactly as on `/ws`, paced the same way.

The backend sends JSON text frames:

`{ "type": "ready", "configurationId": "…" }`
: The vendor session is open. Wait for this before sending audio.

`{ "type": "partial", "text": "…" }`
: The transcript so far. Each one replaces the last.

`{ "type": "final", "text": "…" }`
: Finished text.

`{ "type": "usage", "records": [ … ] }`
: What the vendor billed for, in the same `{ sku, unitPrice, quantity }` shape as a message's `usage`.

`{ "type": "end" }`
: The transcript is complete. The socket then closes with `1000`.

`{ "type": "error", "message": "…" }`
: The session failed. The socket then closes with `1011`, or with `1008` after an idle timeout. The full error is here because a close reason is limited to 123 bytes.

As on `/ws`, a configuration the server will not serve closes the socket with `1008` (or `1011` for a missing credential) before `ready`, and a session that receives no audio for `WS_IDLE_TIMEOUT_MS` is closed.

## Picking a winner

The backend forgets an eval run as soon as its socket closes. To make one configuration's transcript the message's answer, the client sends it back with `POST /messages/:id/winner`; see {doc}`messages`.

```{seealso}
- {doc}`recording`
- {doc}`../asr-configurations`
```
