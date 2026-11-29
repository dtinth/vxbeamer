# Webhook

Set {index}`WEBHOOK_URL` and the server `POST`s each finished message to it, so an integration can act on transcripts without keeping an {doc}`event stream <events>` open.

## When it is called

The server calls the webhook when a message reaches an end state:

- the transcript is finished (`status: "done"`)
- the recording failed, including an idle timeout or the vendor not answering after the client left (`status: "error"`)
- an eval winner replaced the answer (see {doc}`messages`), which can happen after the message was already reported as done

It is not called when a recording starts, for partial transcripts, for deletions or for swipes. Swipes are only on the event stream.

## The request

```
POST <WEBHOOK_URL>
Content-Type: application/json

{ "type": "message.updated", "message": { /* message object */ } }
```

`message` is the same object the event stream carries; see {doc}`messages`. A message can be reported more than once, for example `error` and then `done` after a winner is picked, so use `message.id` to tell repeats apart.

The call is fire-and-forget. The server does not wait for it, does not retry it, and ignores the response and any failure. The request carries no signature, so keep the webhook URL secret, or put the receiver where only the server can reach it.

```{seealso}
- {doc}`events`
- {doc}`../server/configuration`
```
