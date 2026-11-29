(usage)=

# Using vxbeamer

vxbeamer is used through its web app, at [vxbeamer.vercel.app](https://vxbeamer.vercel.app). It works in any modern browser and can be added to a phone's home screen.

```{image} ../images/web-app.png
:alt: The vxbeamer web app
```

## Getting access

The web app does not transcribe anything by itself: it connects to a vxbeamer server, which does. There is no public server. Either get access to a server someone runs for you, or {doc}`run your own <../server/index>`.

To connect, you need a pairing link from that server:

1. Open `https://<the-server>/pair` and sign in. (If someone else runs the server, they can tell you the address and how to sign in.)
2. The page shows a pairing link and a QR code, valid for two minutes.
3. In the web app, open **Settings** (⚙️). Paste the link into **Pair with a link**, or tap **Scan a QR code** and point the camera at the code.
4. Confirm the server's address. Your recordings and transcripts will go to that server, so only continue if you know it.

To pair another device, get a new link; each one works once.

## Recording

- Tap the record button to start, and tap it again to stop. The transcript appears as you speak.
- Tap a transcript to copy it.
- Swipe a transcript left to delete it.
- Swipe it right to beam it to your integrations (for example, a script on your computer that pastes it).

On a computer, keyboard shortcuts work too, except while typing in a text field: `r` starts and stops recording, `c` copies the latest finished transcript, and holding Space records until you let go, then copies the transcript once it is finished.

## Your recordings stay on the device

The web app saves each recording, and its transcript, on the device. The server forgets transcripts after a day, but the web app keeps them, along with their audio, until the newest recordings fill 10 MB; then the oldest go first.

A recording made while the server could not be reached shows as **Not transcribed yet**. Tap the retry button on it to send the saved audio again.

Deleting a transcript deletes its audio from the device, and the transcript on the server.

## Comparing models

If the server offers more than one model, you can replay a recording through several of them and compare the results. When one transcribed it better, pick it, and its transcript replaces the original.
