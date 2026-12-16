# Beaming to your computer

You speak into your phone. Then you swipe the transcript right, and it lands on your computer's clipboard. That's beaming.

The swipe doesn't go to your computer directly.

- It goes to the server, as a `swiped` event.
- A small script on your computer listens for those events.
- When one arrives, the script copies its transcript.

So beaming is the web app's swipe plus that script. Here's how to set it up.

## What you need

- **Node.js 20 or newer** on the computer.
- **An API key for the server.**
  - Whoever runs the server adds it to `API_KEYS`, with your `sub`. See {ref}`api-keys`.
  - Your `sub` is in the web app's Settings, under "Signed in".
- **A clipboard command.**
  - macOS and Windows already have one.
  - On Linux, install `wl-copy` (Wayland) or `xclip` (X11).

## Setting it up

1. Download {download}`beam-to-clipboard.mjs <scripts/beam-to-clipboard.mjs>`.
2. Run it, with your server's address and your API key:

   ```bash
   VXBEAMER_URL=https://<your-server> \
   VXBEAMER_API_KEY=<your-api-key> \
   node beam-to-clipboard.mjs
   ```

3. Wait for "Connected".
4. On your phone, swipe a transcript right.
   - The script prints "Copied", and the text is on your clipboard.

Leave the script running for as long as you want to beam.

```{note}
A swipe made while the script isn't connected is lost. The server doesn't send it again.
```

## How the script works

1. It trades the API key for an access token, with `POST /auth/token`.
2. It opens the event stream with `?events=swiped`, so it only gets swipes.
3. For each swipe, it pipes the message's `final` text into the clipboard command.
4. If the stream closes or goes quiet, it reconnects after 5 seconds.

Want it to do something else with the text, such as paste it or save it to a file? Change the `onEvent` function.

```{literalinclude} scripts/beam-to-clipboard.mjs
:language: javascript
```

```{seealso}
- {doc}`../protocol/events`, for the `swiped` event
- {doc}`../protocol/session`, for API keys and tokens
- {doc}`../protocol/webhook`, if you'd rather the server called you
```
