# Event stream

The {index}`event stream <single: /sse>` lives at `/sse`. It tells a client what's in the subject's message log, and how it changes.

It's a [Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html) stream. So a browser can read it with `EventSource`.

## Connecting

```
GET /sse?access_token=<token>
```

- `EventSource` can't set headers. That's why the token goes in the query string.
- If your client can send headers, an `Authorization: Bearer` header works too.

What comes down the stream:

- Every event is a single `data:` line.
  - It holds one JSON object with a `type` field.
  - There's no `event:` name and no `id:`.
- Every 15 seconds, the server also writes a `: keepalive` comment.
  - This stops proxies from closing an idle stream.
  - An SSE client just ignores it.

## Events

### `snapshot`

This is the first event on every connection. It holds every message the server has for the subject right now, oldest first.

```json
{
  "type": "snapshot",
  "messages": [
    /* message objects */
  ]
}
```

### `created`

A recording socket opened, and its message was created. The message has `status: "recording"`.

```json
{
  "type": "created",
  "message": {
    /* message object */
  }
}
```

### `updated`

A message changed. For example:

- a new partial or final transcript
- a status change
- an eval winner replacing the answer

The event carries the **whole message** as it is now. So replace the client's copy. Don't merge fields into it.

```json
{
  "type": "updated",
  "message": {
    /* message object */
  }
}
```

### `deleted`

A message was deleted with `DELETE /messages/:id`. It could be from this device or another one.

```json
{ "type": "deleted", "messageId": "…" }
```

### `swiped`

Someone swiped a message to send it to integrations. See {doc}`messages`.

- The message itself doesn't change.
- `eventId` is new for every swipe. So a listener can tell two swipes of the same message apart.

```json
{
  "type": "swiped",
  "eventId": "…",
  "message": {
    /* message object */
  }
}
```

## Keeping a client in sync

1. Treat each `snapshot` as the whole truth. It replaces whatever the client had.
2. Then apply `created`, `updated` and `deleted` in order.

There's no resume. If the stream drops, just reconnect.

- The new connection starts with a fresh `snapshot`.
- That snapshot covers any events you missed in between.
- A message might be in an earlier snapshot but missing from the new one. That means it was either deleted or has expired (see {ref}`protocol-retention`).
  - The stream doesn't say which.

## Filtering

Want only some event types? Add `?events=` with a comma-separated list:

```
GET /sse?access_token=<token>&events=swiped
```

- A filtered stream skips the `snapshot`.
- This suits a script that only acts on swipes.
  - For example, one that copies a swiped transcript to the clipboard of the machine it runs on.

```{seealso}
- {doc}`messages`, for the message object
- {doc}`webhook`, to be called instead of keeping a stream open
```
