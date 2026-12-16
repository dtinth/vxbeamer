# Sign-in and pairing

A vxbeamer server has two ways in:

- **People** sign in with an OIDC identity provider.
  - They do it on the server's own `/pair` page.
  - Then they pair each client they use.
- **Scripts** use an API key.

Both end up with the same short-lived access token. So the rest of the server doesn't care which way was used.

Writing a client? The details of tokens are in {doc}`../protocol/session`.

## The identity provider

The server runs the OIDC sign-in itself, on its `/pair` page. Clients never talk to the identity provider. They only receive a pairing link.

The provider must do these five things:

1. **Publish a discovery document.**
   - It goes at the standard `/.well-known/openid-configuration` path.
   - Set `OIDC_DISCOVERY_URL` to it.
2. **Allow a public client using PKCE.**
   - The `/pair` page runs the authorization code flow in the browser.
   - It uses an S256 code challenge and no client secret.
   - It asks for the `openid profile` scopes.
   - Set `OIDC_CLIENT_ID` to the client's id.
   - If the ID token's audience is different from that id, also set `OIDC_AUDIENCE`.
3. **Accept `https://<your-server>/pair` as a redirect URI.**
   - Register it as an exact match, not a wildcard.
   - Is the server behind a proxy, and shouldn't use the address it sees? Set `PUBLIC_URL`.
4. **Allow cross-origin requests to its token endpoint** from your server's origin.
   - That's because the `/pair` page calls it from the browser.
5. **Only issue tokens to people who should get in.**
   - vxbeamer has no user list of its own.
   - Anyone the provider signs in can use the server.
   - Each person (each `sub`) gets their own separate set of messages.

These self-hosted, open-source identity providers meet all of these:

- [Authentik](https://goauthentik.io)
- [Zitadel](https://zitadel.com)

(pairing-a-client)=

## Pairing a client

Clients don't sign in themselves. They pair:

1. Open `https://<your-server>` in any browser and sign in.
   - It redirects to the `/pair` page.
2. The page shows a one-time pairing link and its QR code.
3. In the client, paste the link or scan the QR code.
   - In the web app, both are in Settings. See {doc}`../use/index`.

A few things about the link:

- It's meant for a client. Opening it in a browser does nothing, except say it's a pairing link.
- It carries the server's address and a 12-character code.
- The client redeems the code for its own session.
- Codes are valid for two minutes, and work once.
- Codes are kept in memory. So a server running several instances would need to share them.

(api-keys)=

## API keys

For scripts, set `API_KEYS` to `<sub>:<key>` pairs, separated by commas:

```
API_KEYS=your-sub-claim:my-secret-key,your-sub-claim:another-secret
```

The `<sub>` decides whose messages the script sees and creates.

- To share your messages with a script, use your own OIDC `sub`.
- To find it, pair the web app and open Settings (⚙️). Copy it from the "Signed in" section.
- A person can have several keys. That's handy for rotation, or for different scripts.

A script swaps its key for an access token before calling anything else. See {doc}`../protocol/session`.

## The session secret

`OIDC_SECRET` signs every access and refresh token the server issues.

- Set it to a long random string.
- Changing it signs every client out. Each one has to pair again.
