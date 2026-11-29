# Messages

A {index}`message` is one recording's transcript, as the backend holds it. Every recording socket creates one. The event stream, `GET /messages` and the webhook all carry the same object.

## The message object

```json
{
  "id": "6f1c…",
  "referenceId": "r1",
  "status": "done",
  "final": "Good morning, everyone.",
  "createdAt": 1764405594000,
  "updatedAt": 1764405601000,
  "configurationId": "qwen/qwen3-asr-flash-realtime-2026-02-10",
  "usage": [{ "sku": "…", "unitPrice": 0.0001, "quantity": 7 }]
}
```

`id`
: Assigned by the backend when the recording socket opens. Use it for `DELETE`, swipe and winner requests.

`referenceId`
: The `reference_id` the recording client chose, if it sent one. See {doc}`recording`.

`status`
: `recording` while the socket is open and the vendor is working, then `done` or `error`. Picking an eval winner can turn `error` into `done`.

`partial`
: The transcript so far, while the vendor is still working on it. Each update replaces it, and it is removed once `final` arrives.

`final`
: The finished transcript. Present once the vendor has finalised some text; on a message that is still `recording` it can be updated again.

`error`
: Why the message is `error`. Only present then.

`createdAt`, `updatedAt`
: Milliseconds since the Unix epoch. `updatedAt` changes on every update, and the {ref}`24-hour retention <protocol-retention>` counts from it.

`configurationId`
: The model configuration that produced the current `final`: the recording's own, or the eval winner's after one is picked.

`usage`
: What the vendor reported it billed for, as a list of `{ sku, unitPrice, quantity }`. Absent when the vendor reports nothing.

Transcripts are tidied before any client sees them, partials and finals alike: trailing whitespace is removed, and common Thai Unicode encoding mistakes are fixed. Text in other languages is left alone.

## Reading messages

`GET /messages`
: `{ "messages": [ … ] }`: every message the backend holds for the subject, oldest first. The same list a `snapshot` carries.

`GET /messages/:id`
: The message object, or `404`.

## Deleting a message

`DELETE /messages/:id` removes the message and sends a `deleted` event to every connected client. It answers `{ "ok": true }`, or `404` if there is no such message (including one that has already expired).

## Swiping a message

`POST /messages/:id/swipe` sends a `swiped` event carrying the message to every connected client. It changes nothing. It is how the web app's swipe-right reaches integrations, like the desktop app copying the transcript on another machine. Answers `{ "ok": true }` or `404`.

## Replacing the answer with an eval winner

After {doc}`comparing configurations <evaluation>`, a client can make another configuration's transcript the message's answer:

```
POST /messages/:id/winner
{ "configurationId": "xai/grok-voice-transcribe-2.0", "transcript": "Good morning, everyone." }
```

The backend sets `final` to the transcript (tidied as above), sets `configurationId`, marks the message `done`, sends an `updated` event and calls the {doc}`webhook <webhook>` again.

It answers:

- `200` with `{ "ok": true, "upload": … }`
- `400` when the body is not valid, the transcript is over 100,000 characters, or the server does not serve `configurationId`
- `404` when there is no such message
- `409` when the message is still `recording`, because the live session would overwrite the winner moments later

The backend cannot check the transcript itself, since it never saw the eval run and holds no audio. The write only ever touches the caller's own messages.

`upload` is `null` unless eval storage is configured, and also if signing the URLs fails: the winner is applied first, so storage trouble never fails the pick. When it is configured, it holds presigned URLs where the client can store this pick for later analysis:

```json
{
  "vote": { "url": "https://…", "key": "…" },
  "evalSet": { "url": "https://…", "key": "…" },
  "expiresInSeconds": 300
}
```

Each URL accepts one `PUT` of `application/json`, starting within `expiresInSeconds`. The web app always uploads the `vote`, which records which configuration won and holds no transcript or audio. It uploads the `evalSet`, which adds the recording as a WAV file and every candidate's transcript, only when the user ticks the box to save it. Either way the client uploads straight to the bucket, so the audio never passes through the backend.

```{seealso}
- {doc}`events`
- {doc}`evaluation`
```
