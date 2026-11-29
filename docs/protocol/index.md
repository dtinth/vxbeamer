# Backend protocol

This section describes how a client talks to the vxbeamer backend: how audio goes in, how transcripts come out, and what the backend keeps. It is written for anyone building a client (the web app, the Android app and the desktop app all speak it) or an integration that reacts to transcripts.

For a list of every route, see {doc}`../api`. For how a client gets an access token, see {doc}`../authentication`.

## The three channels

A client uses three channels, each for one direction of traffic:

{index}`Recording socket <single: recording socket>` (`/ws`)
: Audio goes **in**. The client streams PCM over a WebSocket. The backend never sends anything back on it except a close frame. See {doc}`recording`.

{index}`Event stream <single: event stream>` (`/sse`)
: State comes **out**. A Server-Sent Events stream that starts with every current message and then reports each change. Transcripts arrive here, not on the recording socket. See {doc}`events`.

REST
: Reading, deleting and acting on messages: `GET /messages`, `DELETE /messages/:id`, swipes and eval winners. See {doc}`messages`.

Splitting it this way means every device signed in as the same person sees the same transcripts at the same time, whichever device recorded them.

## Subjects

Everything is scoped to a {index}`subject`: the `sub` claim inside the access token. A subject's messages, its event stream and its recordings are invisible to every other subject. Two devices signed in as the same person (or an API key issued for the same `sub`) share one message log and both receive every event.

## A recording, end to end

1. Every client that wants to see transcripts has `/sse` open. Each received a `snapshot` when it connected.
2. The recording client makes up a reference id, say `r1`, and opens `/ws?reference_id=r1`.
3. The backend opens a session with the ASR vendor, creates a message with `status: "recording"` and `referenceId: "r1"`, and sends a `created` event to every client.
4. The recording client streams PCM binary frames. The backend forwards them to the vendor, and each partial transcript the vendor returns goes out as an `updated` event.
5. The recording client sends `{"type": "stop"}`.
6. The vendor sends the final transcript, which goes out as an `updated` event with `final` set. When the vendor says it is finished, the backend marks the message `status: "done"`, sends one more `updated` event, calls the {doc}`webhook`, and closes the recording socket with code `1000`.

The recording client is usually subscribed to the event stream too, so it sees its own `created` and `updated` events. It finds its message among them by the `reference_id` it chose when it opened the socket. The backend assigns the message `id`, and the client only learns it from the event stream.

(protocol-retention)=

## What the backend keeps

The backend is not an archive:

- Messages live **in memory**, so a restart loses them all.
- A message is dropped **24 hours after it last changed**. A snapshot, a `GET /messages` or a `GET /messages/:id` leaves it out from then on, and no `deleted` event is sent.
- **Audio is never stored.** The backend passes it to the ASR vendor and forgets it.

A client that wants to keep transcripts or audio for longer has to keep them itself. The web app and the Android app both store recordings on the device for this reason. Because an expired message simply stops appearing, a client cannot tell "deleted on another device while I was offline" apart from "expired". Only a `deleted` event, received while connected, means a person deleted it.

```{seealso}
- {doc}`recording`
- {doc}`events`
- {doc}`messages`
- {doc}`evaluation`
- {doc}`webhook`
```

```{toctree}
:hidden:
:maxdepth: 2

recording
events
messages
evaluation
webhook
```
