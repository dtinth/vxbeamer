# Messages

A {index}`message` is one recording's transcript, as the server holds it.

- Every recording socket creates one.
- The event stream, `GET /messages` and the webhook all carry the same object.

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
: The server assigns it when the recording socket opens. Use it for `DELETE`, swipe and winner requests.

`referenceId`
: The `reference_id` the recording client chose, if it sent one. See {doc}`recording`.

`status`
: It's `recording` while the socket is open and the vendor is working.
Then it becomes `done` or `error`.
Picking an eval winner can turn `error` into `done`.

`partial`
: The transcript so far, while the vendor is still working on it.
Each update replaces it.
It's removed once `final` arrives.

`final`
: The finished transcript. It's present once the vendor has finalised some text.
While the message is still `recording`, it can be updated again.

`error`
: Why the message is `error`. It's only present then.

`createdAt`, `updatedAt`
: Milliseconds since the Unix epoch.
`updatedAt` changes on every update.
The {ref}`24-hour retention <protocol-retention>` counts from `updatedAt`.

`configurationId`
: The model configuration that produced the current `final`.
That's the recording's own configuration, or the eval winner's once one is picked.

`usage`
: What the vendor reported it billed for. It's a list of `{ sku, unitPrice, quantity }`.
It's absent when the vendor reports nothing.

Transcripts are tidied before any client sees them. This goes for partials and finals alike.

- Trailing whitespace is removed.
- Common Thai Unicode encoding mistakes are fixed.
- Text in other languages is left alone.

## Reading messages

`GET /messages`
: Returns `{ "messages": [ … ] }`. That's every message the server holds for the subject, oldest first.
It's the same list a `snapshot` carries.

`GET /messages/:id`
: Returns the message object, or `404`.

## Deleting a message

`DELETE /messages/:id` removes the message. It also sends a `deleted` event to every connected client.

- It answers `{ "ok": true }`.
- Or `404` if there's no such message. That includes one that has already expired.

## Swiping a message

`POST /messages/:id/swipe` sends a `swiped` event to every connected client. The event carries the message.

- It changes nothing.
- It's how the web app's swipe-right reaches integrations.
  - For example, a script on another machine that copies the transcript.
- It answers `{ "ok": true }` or `404`.

## Replacing the answer with an eval winner

After {doc}`comparing configurations <evaluation>`, a client can make another configuration's transcript the message's answer:

```
POST /messages/:id/winner
{ "configurationId": "xai/grok-voice-transcribe-2.0", "transcript": "Good morning, everyone." }
```

The server then:

1. sets `final` to the transcript (tidied as above)
2. sets `configurationId`
3. marks the message `done`
4. sends an `updated` event
5. calls the {doc}`webhook <webhook>` again

It answers:

- `200` with `{ "ok": true, "upload": … }`
- `400` when:
  - the body isn't valid,
  - the transcript is over 100,000 characters, or
  - the server doesn't serve `configurationId`
- `404` when there's no such message
- `409` when the message is still `recording`
  - The live session would overwrite the winner moments later.

The server can't check the transcript itself.

- It never saw the eval run.
- It holds no audio.

The write only ever touches the caller's own messages.

### The `upload` field

`upload` is `null` in two cases:

- eval storage isn't configured, or
- signing the URLs failed.
  - The winner is applied first. So storage trouble never fails the pick.

When storage is configured, `upload` holds presigned URLs. The client can store this pick there for later analysis:

```json
{
  "vote": { "url": "https://…", "key": "…" },
  "evalSet": { "url": "https://…", "key": "…" },
  "expiresInSeconds": 300
}
```

Each URL accepts one `PUT` of `application/json`. It has to start within `expiresInSeconds`.

- The web app always uploads the `vote`.
  - It records which configuration won.
  - It holds no transcript or audio.
- It uploads the `evalSet` only when the user ticks the box to save it.
  - This adds the recording as a WAV file.
  - It also adds every candidate's transcript.

Either way, the client uploads straight to the bucket. The audio never passes through the server.

```{seealso}
- {doc}`events`
- {doc}`evaluation`
```
