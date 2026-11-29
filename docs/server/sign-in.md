# Sign-in and pairing

A vxbeamer server has two ways in:

- **People** sign in with an OIDC identity provider, on the server's own `/pair` page, and then pair each client they use.
- **Scripts** use an API key.

Both end in the same short-lived access token, so the rest of the server does not care which one was used. The details of tokens, for anyone writing a client, are in {doc}`../protocol/session`.

## The identity provider

The server runs the OIDC sign-in itself, on its `/pair` page. Clients never talk to the identity provider; they only receive a pairing link. The provider must:

1. **Publish a discovery document** at the standard `/.well-known/openid-configuration` path. Set `OIDC_DISCOVERY_URL` to it.
2. **Allow a public client using PKCE.** The `/pair` page runs the authorization code flow in the browser, with an S256 code challenge and no client secret, asking for the `openid profile` scopes. Set `OIDC_CLIENT_ID` to the client's id (and `OIDC_AUDIENCE` if the ID token's audience differs from it).
3. **Accept `https://<your-server>/pair` as a redirect URI.** Register it as an exact match, not a wildcard. Set `PUBLIC_URL` if the server sits behind a proxy and should not use the address it sees.
4. **Allow cross-origin requests to its token endpoint** from your server's origin, since the `/pair` page calls it from the browser.
5. **Only issue tokens to people who should get in.** vxbeamer has no user list of its own: anyone the provider signs in can use the server, and each person (each `sub`) gets their own separate set of messages.

[Authentik](https://goauthentik.io) is a self-hosted, open-source identity provider that meets all of these requirements.

(pairing-a-client)=

## Pairing a client

Clients do not sign in themselves; they pair:

1. Open `https://<your-server>/pair` in any browser and sign in.
2. The page shows a one-time pairing link and its QR code.
3. In the client, paste the link or scan the QR code. In the web app, both are in Settings; see {doc}`../use/index`.

Opening the link in a browser does nothing but say it is a pairing link: it is meant for a client. The link carries the server's address and a 12-character code, and the client redeems the code for its own session. Codes are valid for two minutes and work once. They are kept in memory, so a server running several instances would need to share them.

## API keys

For scripts, set `API_KEYS` to `<sub>:<key>` pairs, separated by commas:

```
API_KEYS=your-sub-claim:my-secret-key,your-sub-claim:another-secret
```

The `<sub>` decides whose messages the script sees and creates, so to share your messages with a script, use your own OIDC `sub`. To find it, pair the web app, open Settings (⚙️) and copy it from the "Signed in" section. A person can have several keys, for rotation or for different scripts.

A script exchanges its key for an access token before calling anything else; see {doc}`../protocol/session`.

## The session secret

`OIDC_SECRET` signs every access and refresh token the server issues. Set it to a long random string. Changing it signs every client out, and each has to pair again.
