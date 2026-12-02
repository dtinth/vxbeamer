# Getting a session

Every endpoint needs an {index}`access token`, except these:

- `/healthz`
- `/auth/*`
- the `/pair` page

A client can get a token in one of three ways. They all lead to the same kind of token. It's scoped to one {doc}`subject <index>`.

## Pairing

This is how an interactive client signs in. The client never talks to the identity provider. Instead:

1. A person signs in on the server's `/pair` page.
2. The page shows a {index}`pairing link`.
3. The person gives the link to the client.

The link looks like this:

```
https://<server>/pair#<code>
```

- The link's origin is the server's address.
  - So the client learns where to connect from the link itself.
  - It needs no other configuration.
- The code is 12 characters of Crockford base32.
  - That's `0`–`9` and `A`–`Z`, without `I`, `L`, `O` and `U`.
  - Accept it in any case, and with spaces or dashes in it.
- A code is valid for two minutes, and works once.

Some safety rules for the client:

- Only accept `https:` links, or `http:` to `localhost`.
- Before redeeming, show the person the server's address and ask them to confirm.
  - From then on, their recordings go to that server.

Redeem the code:

```
POST /auth/pair
{ "code": "7K3M9QX2BC4D" }
```

```json
{
  "token_type": "Bearer",
  "access_token": "…",
  "refresh_token": "…",
  "expires_in": 900
}
```

It can also answer:

- `401` for a code that's wrong, expired or already used.
- `429` after too many attempts.
  - The limit is 10 a minute from one address, and 120 a minute overall.

## Refreshing

An access token lasts 15 minutes. (`expires_in` is in seconds.) Before it runs out, trade the refresh token for a new pair:

```
POST /auth/refresh
{ "refresh_token": "…" }
```

The answer has the same shape as the pairing one.

- A refresh token lasts three days from when it was issued.
- Each refresh issues a new one.
  - So a client that's used at least every three days stays signed in.
- A `401` means the refresh token is no longer valid. The client has to be paired again.

## API keys

A script with an {doc}`API key <../server/sign-in>` exchanges it for an access token:

```
POST /auth/token
{ "api_key": "…" }
```

```json
{ "token_type": "Bearer", "access_token": "…", "expires_in": 900 }
```

- There's no refresh token. When the access token runs out, exchange the key again.
- An unknown key gets a `401`.

## OIDC ID tokens

`POST /auth/session` with `{ "id_token": "…" }` exchanges an ID token for a session.

- The ID token comes from the server's identity provider.
- The answer has the same shape as pairing.
- The `/pair` page uses it after its own sign-in.

A client could use it too, if it ran an OIDC sign-in itself. But pairing exists so that no client has to.

## Using the token

Send the access token with every request. You can send it as a header:

```
Authorization: Bearer <access_token>
```

Or as a query parameter:

```
?access_token=<access_token>
```

Browsers can't set headers on `EventSource` or `WebSocket`. So the web app uses the query parameter for `/sse`, `/ws` and `/asr/eval`.

A missing, expired or invalid token gets a `401`.

```{seealso}
- {doc}`../server/sign-in`, for setting up sign-in on a server
- {doc}`recording`
- {doc}`events`
```
