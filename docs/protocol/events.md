# Event stream

The {index}`event stream <single: /sse>` at `/sse` is how a client learns what is in the subject's message log and how it changes. It is a [Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html) stream, so a browser can read it with `EventSource`.

## Connecting

```
GET /sse?access_token=<token>
```

`EventSource` cannot set headers, so the token goes in the query string. An `Authorization: Bearer` header also works for clients that can send one.

Every event is a single `data:` line holding one JSON object with a `type` field. Events carry no `event:` name and no `id:`. The backend also writes a `: keepalive` comment every 15 seconds so proxies do not close an idle stream; an SSE client ignores it.

## Events

### `snapshot`

The first event on every connection: every message the backend currently holds for the subject, oldest first.

```json
{
  "type": "snapshot",
  "messages": [
    /* message objects */
  ]
}
```

### `created`

A recording socket opened and its message was created, with `status: "recording"`.

```json
{
  "type": "created",
  "message": {
    /* message object */
  }
}
```

### `updated`

A message changed: a new partial or final transcript, a status change, or an eval winner replacing the answer. The event carries the **whole message** as it now stands, so replace the client's copy rather than merging fields into it.

```json
{
  "type": "updated",
  "message": {
    /* message object */
  }
}
```

### `deleted`

A message was deleted with `DELETE /messages/:id`, from this device or another.

```json
{ "type": "deleted", "messageId": "…" }
```

### `swiped`

Someone swiped a message to send it to integrations; see {doc}`messages`. The message itself does not change. `eventId` is new for every swipe, so a listener can tell two swipes of the same message apart.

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

Treat each `snapshot` as the whole truth, replacing whatever the client held, then apply `created`, `updated` and `deleted` in order.

There is no resume. If the stream drops, reconnect: the new connection starts with a fresh `snapshot`, and any events in between are covered by it. A message that was in an earlier snapshot and is missing from the new one was either deleted or has expired (see {ref}`protocol-retention`); the stream does not say which.

## Filtering

Add `?events=` with a comma-separated list of event types to receive only those:

```
GET /sse?access_token=<token>&events=swiped
```

A filtered stream skips the `snapshot`. This suits a script that only acts on swipes, for example one that copies a swiped transcript to the clipboard of the machine it runs on.

```{seealso}
- {doc}`messages`, for the message object
- {doc}`webhook`, to be called instead of keeping a stream open
```
