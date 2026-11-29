# Operating a server

Things worth knowing once a server is running.

## It is not an archive

The server keeps messages **in memory**, for **24 hours after they last changed**. A restart loses them all, and nothing is ever written to disk. Audio is never stored at all: the server passes it to the vendor and forgets it.

The clients keep their own copies. The web app saves each recording and its transcript on the device, so a memo outlives the server's copy; see {doc}`../use/index`. If you want transcripts kept somewhere else as well, have the server send them on with a {doc}`webhook <../protocol/webhook>`.

## Vendor connections

Most vendors cap how many streaming sessions an account can hold open at once. The server closes a recording that sends no audio for `WS_IDLE_TIMEOUT_MS` (60 seconds by default), so a client that disappears mid-recording does not hold one of those sessions forever. It does the same when a client disconnects and the vendor then never answers.

## Behind a proxy

The proxy must forward WebSocket upgrades on `/ws` and `/asr/eval`, and must not buffer `/sse`, which is a long-lived stream. The server sends a keepalive on it every 15 seconds, so an idle stream is not cut off as long as the proxy's timeout is longer than that.

Pairing links use the address a request came in on. If that is an internal address, set `PUBLIC_URL` to the one clients should use.

## One instance

Messages, pairing codes and the event streams all live in the memory of one process. Run a single instance; several behind a load balancer would each see only part of the picture.

```{seealso}
- {doc}`configuration`
- {doc}`../protocol/index`
```
