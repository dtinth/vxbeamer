# Webhook

Set {index}`WEBHOOK_URL`, and the server `POST`s each finished message to it. That way, an integration can act on transcripts without keeping an {doc}`event stream <events>` open.

## When it is called

The server calls the webhook when a message reaches an end state:

- The transcript is finished (`status: "done"`).
- The recording failed (`status: "error"`). This includes:
  - an idle timeout
  - the vendor not answering after the client left
- An eval winner replaced the answer. See {doc}`messages`.
  - This can happen after the message was already reported as done.

It's not called for:

- a recording starting
- partial transcripts
- deletions
- swipes (those are only on the event stream)

## The request

```
POST <WEBHOOK_URL>
Content-Type: application/json

{ "type": "message.updated", "message": { /* message object */ } }
```

`message` is the same object the event stream carries. See {doc}`messages`.

A message can be reported more than once. For example, `error`, and then `done` after a winner is picked. Use `message.id` to tell repeats apart.

The call is fire-and-forget. The server:

- doesn't wait for it
- doesn't retry it
- ignores the response, and any failure

The request carries no signature. So keep the webhook URL secret, or put the receiver where only the server can reach it.

```{seealso}
- {doc}`events`
- {doc}`../server/configuration`
```
