(usage)=

# Using vxbeamer

You use vxbeamer through its web app, at [vxbeamer.vercel.app](https://vxbeamer.vercel.app).

- It works in any modern browser.
- You can add it to your phone's home screen.

```{image} ../images/web-app.png
:alt: The vxbeamer web app
```

To change how the web app behaves, see {doc}`settings`.

```{toctree}
:hidden:
:maxdepth: 2

settings
```

(usage-access)=

## Getting access

The web app doesn't transcribe anything by itself. It connects to a vxbeamer server, and the server does the work.

There's no public server. So you can either:

- get access to a server someone runs for you, or
- {doc}`run your own <../server/index>`.

To connect, you need a pairing link from that server:

1. Open the server's address, like `https://<the-server>`, and sign in.
   - It takes you to the pairing page, `/pair`.
   - If someone else runs the server, they can tell you the address and how to sign in.
2. The page shows a pairing link and a QR code. They're valid for two minutes.
3. In the web app, open **Settings** (⚙️). Then either:
   - paste the link into **Pair with a link**, or
   - tap **Scan a QR code** and point the camera at the code.
4. Confirm the server's address.
   - Your recordings and transcripts will go to that server.
   - So only continue if you know it.

Want to pair another device? Get a new link. Each link works once.

Signed out, or your session ran out?

- The app remembers the last server you paired with.
- In **Settings**, tap **Get a new pairing link from** that server.
  - It opens the server's pairing page.
- Then pair again with the new link, as above.
  - The same server won't ask you to confirm it again.

(usage-recording)=

## Recording

- Tap the record button to start. Tap it again to stop.
  - The transcript appears as you speak.
- Tap a transcript to copy it.
- Swipe a transcript left to delete it.
- Swipe it right to beam it to your integrations.
  - For example, a script on your computer that copies it. See {doc}`../integrate/beaming`.

On a computer, you can use keyboard shortcuts too.

- `r` starts and stops recording.
- `c` copies the latest finished transcript.
- Hold Space to record. Let go to stop.
  - Once the transcript is finished, it's copied.

## Your recordings stay on the device

The web app saves each recording and its transcript on your device.

- The server forgets transcripts after a day.
- The web app keeps them, with their audio, until the newest recordings fill 10 MB.
  - After that, the oldest ones go first.

Sometimes the server can't be reached while you record. That recording shows as **Not transcribed yet**. Tap the retry button on it to send the saved audio again.

Deleting a transcript deletes two things:

- its audio on your device
- the transcript on the server

## Comparing models

Does the server offer more than one model? Then you can replay a recording through several of them and compare the results.

If one did a better job, pick it. Its transcript replaces the original.
