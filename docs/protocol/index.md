# Building a client

This section describes the protocol a vxbeamer server speaks. It covers:

- how a client signs in
- how audio goes in
- how transcripts come out
- what the server keeps

It's for anyone writing their own client, or an integration that acts on transcripts. The web app is one such client. It speaks nothing but this protocol.

Start with {doc}`session`. For a list of every route, see {doc}`api`.

## The three channels

A client uses three channels. Each one carries traffic in one direction.

{index}`Recording socket <single: recording socket>` (`/ws`)
: Audio goes **in**. The client streams PCM over a WebSocket. The server never sends anything back on it, except a close frame. See {doc}`recording`.

{index}`Event stream <single: event stream>` (`/sse`)
: State comes **out**. It's a Server-Sent Events stream. It starts with every current message, then reports each change. Transcripts arrive here, not on the recording socket. See {doc}`events`.

REST
: For reading, deleting and acting on messages. That's `GET /messages`, `DELETE /messages/:id`, swipes and eval winners. See {doc}`messages`.

Why split it this way? Every device signed in as the same person sees the same transcripts at the same time. It doesn't matter which device recorded them.

## Subjects

Everything is scoped to a {index}`subject`. That's the `sub` claim inside the access token.

- Other subjects can't see a subject's messages, event stream or recordings.
- Two devices signed in as the same person share one message log.
  - The same goes for an API key issued for the same `sub`.
  - Both receive every event.

## A recording, end to end

1. Every client that wants to see transcripts has `/sse` open.
   - Each one got a `snapshot` when it connected.
2. The recording client makes up a reference id, say `r1`. It opens `/ws?reference_id=r1`.
3. The server does three things:
   - It opens a session with the ASR vendor.
   - It creates a message with `status: "recording"` and `referenceId: "r1"`.
   - It sends a `created` event to every client.
4. The recording client streams PCM binary frames.
   - The server forwards them to the vendor.
   - Each partial transcript the vendor returns goes out as an `updated` event.
5. The recording client sends `{"type": "stop"}`.
6. The vendor sends the final transcript. It goes out as an `updated` event with `final` set.
7. When the vendor says it's finished, the server:
   - marks the message `status: "done"`
   - sends one more `updated` event
   - calls the {doc}`webhook`
   - closes the recording socket with code `1000`

The recording client is usually subscribed to the event stream too. So it sees its own `created` and `updated` events.

- It finds its message among them by the `reference_id` it chose when it opened the socket.
- The server assigns the message `id`. The client only learns it from the event stream.

(protocol-retention)=

## What the server keeps

The server is not an archive:

- Messages live **in memory**. A restart loses them all.
- A message is dropped **24 hours after it last changed**.
  - From then on, a snapshot, a `GET /messages` or a `GET /messages/:id` leaves it out.
  - No `deleted` event is sent.
- **Audio is never stored.** The server passes it to the ASR vendor and forgets it.

Want to keep transcripts or audio for longer? Your client has to keep them itself. That's why the web app stores recordings and their transcripts on the device.

An expired message simply stops appearing. So a client can't tell these two apart:

- "deleted on another device while I was offline"
- "expired"

Only a `deleted` event, received while connected, means a person deleted it.

```{seealso}
- {doc}`session`
- {doc}`recording`
- {doc}`events`
- {doc}`messages`
- {doc}`evaluation`
- {doc}`webhook`
- {doc}`api`
```

```{toctree}
:hidden:
:maxdepth: 2

session
recording
events
messages
evaluation
webhook
api
```
