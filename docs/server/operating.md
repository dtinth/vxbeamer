# Operating a server

Things worth knowing once a server is running.

## It is not an archive

The server keeps messages **in memory**, for **24 hours after they last changed**.

- A restart loses them all.
- Nothing is ever written to disk.
- Audio is never stored at all. The server passes it to the vendor and forgets it.

The clients keep their own copies.

- The web app saves each recording and its transcript on the device.
- So a memo outlives the server's copy. See {doc}`../use/index`.
- Want transcripts kept somewhere else as well? Have the server send them on with a {doc}`webhook <../protocol/webhook>`.

## Vendor connections

Most vendors cap how many streaming sessions an account can hold open at once.

So the server closes a recording that sends no audio for `WS_IDLE_TIMEOUT_MS`. That's 60 seconds by default.

- This way, a client that disappears mid-recording doesn't hold one of those sessions forever.
- The server does the same when a client disconnects and the vendor then never answers.

## Behind a proxy

The proxy must:

- forward WebSocket upgrades on `/ws` and `/asr/eval`
- not buffer `/sse`, which is a long-lived stream

The server sends a keepalive on `/sse` every 15 seconds. So an idle stream isn't cut off, as long as the proxy's timeout is longer than that.

Pairing links use the address a request came in on. If that's an internal address, set `PUBLIC_URL` to the one clients should use.

## One instance

Messages, pairing codes and the event streams all live in the memory of one process.

- Run a single instance.
- Several behind a load balancer would each see only part of the picture.

```{seealso}
- {doc}`configuration`
- {doc}`../protocol/index`
```
