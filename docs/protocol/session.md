# Getting a session

Every endpoint except `/healthz`, `/auth/*` and the `/pair` page needs an {index}`access token`. A client gets one in one of three ways, and they all lead to the same kind of token, scoped to one {doc}`subject <index>`.

## Pairing

This is how an interactive client signs in. The client never talks to the identity provider: a person signs in on the server's `/pair` page, which shows a {index}`pairing link`, and gives the link to the client.

The link has the form:

```
https://<server>/pair#<code>
```

- The link's origin is the server's address, so the client learns where to connect from the link itself and needs no other configuration.
- The code is 12 characters of Crockford base32 (`0`–`9` and `A`–`Z` without `I`, `L`, `O` and `U`). Accept it in any case and with spaces or dashes in it.
- A code is valid for two minutes and works once.

A client should only accept `https:` links, or `http:` to `localhost`. Before redeeming, show the person the server's address and ask them to confirm: from then on, their recordings go to that server.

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

It answers `401` for a code that is wrong, expired or already used, and `429` after too many attempts (10 a minute from one address, 120 a minute overall).

## Refreshing

An access token lasts 15 minutes (`expires_in` is in seconds). Before it runs out, trade the refresh token for a new pair:

```
POST /auth/refresh
{ "refresh_token": "…" }
```

The answer has the same shape as the pairing one. A refresh token lasts three days from when it was issued, and each refresh issues a new one, so a client used at least every three days stays signed in. A `401` means the refresh token is no longer valid, and the client has to be paired again.

## API keys

A script with an {doc}`API key <../server/sign-in>` exchanges it for an access token:

```
POST /auth/token
{ "api_key": "…" }
```

```json
{ "token_type": "Bearer", "access_token": "…", "expires_in": 900 }
```

There is no refresh token: when the access token runs out, exchange the key again. An unknown key gets a `401`.

## OIDC ID tokens

`POST /auth/session` with `{ "id_token": "…" }` exchanges an ID token from the server's identity provider for a session, in the same shape as pairing. The `/pair` page uses it after its own sign-in. A client could use it too if it ran an OIDC sign-in itself, but pairing exists so that no client has to.

## Using the token

Send the access token with every request, either as a header or as a query parameter:

```
Authorization: Bearer <access_token>
```

```
?access_token=<access_token>
```

Browsers cannot set headers on `EventSource` or `WebSocket`, so the web app uses the query parameter for `/sse`, `/ws` and `/asr/eval`. A missing, expired or invalid token gets a `401`.

```{seealso}
- {doc}`../server/sign-in`, for setting up sign-in on a server
- {doc}`recording`
- {doc}`events`
```
