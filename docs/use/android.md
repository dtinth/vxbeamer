# The Android app

There's also an Android app, called **vxbeamer transmitter**. It does the same job as the web app, from an Android phone.

- It keeps working when the network doesn't.
  - Each recording is saved on the phone first.
  - It's sent to the server as you speak, and again later if that fails.
- You can start recording from inside any app.
- It can also relay audio from a Wear OS watch. See {ref}`the-watch`.

```{note}
The app works on real phones. The watch part hasn't been tested on a real watch yet.
```

The code is in `apps/watch`. Its [README](https://github.com/dtinth/vxbeamer/tree/main/apps/watch) has the developer details.

## Installing it

The app isn't in the Play Store. You install the APK file yourself.

To get the APK, either:

- download it from GitHub Actions, or
- build it yourself.

### Download it

1. Open the [Build Watch Apps](https://github.com/dtinth/vxbeamer/actions/workflows/watch.yml) workflow and pick the newest run on `main`.
   - You need to be signed in to GitHub to download the files.
2. At the bottom of the page, download `vxbeamer-watch-relay-mobile-debug`.
3. Unzip it, and copy `mobile-debug.apk` to your phone.
4. Open the file on the phone, and allow it to install.

GitHub deletes these files after a while. If the newest run has none, build the APK yourself.

### Build it

You need JDK 21 and the Android SDK.

```bash
cd apps/watch
./gradlew assembleDebug
adb install mobile/build/outputs/apk/debug/mobile-debug.apk
```

## Pairing

Like the web app, the Android app needs a pairing link from a server.

1. Open `https://<the-server>/pair` on any device, and sign in.
2. In the app, either:
   - tap **Scan QR code** and point the camera at the code, or
   - paste the link into **Pairing link**, then tap **Pair**.
3. Confirm the server's address.
   - Only continue if you know the server.

The app now shows **Signed in**, and the server's address. **Sign out** forgets the pairing.

## Recording

There are three ways to start.

- **In the app**: tap **Start transcribing**, then **Record**. Tap **Stop** to stop.
  - The button is at the bottom, near your thumb.
  - Your transcripts are listed above it, newest at the bottom.
- **The Quick Settings tile**: add the **Transcribe** tile to your phone's Quick Settings. Then swipe down and tap it to start or stop.
  - It needs no extra permission.
- **The floating button**: a record button that stays on top of every app.
  - Turn on **Floating button** in the app.
  - It needs the "display over other apps" permission. The app asks for it.
  - You can drag it around. It shows the live transcript while you speak.
  - Some apps, such as banking apps, hide it while they're open.
  - The **Floating button** tile turns it on and off from Quick Settings.

Did you leave the app while it was recording? Then it shrinks into a small picture-in-picture window.

- The window only shows what's happening.
- To stop, tap the window, then tap its stop button.

When a transcript arrives while the app is open, it's copied to the clipboard.

- Android doesn't let the app copy while you're in another app.
- You can always copy it later. Tap it in the list.

**Keep screen on** stops the screen from sleeping while the record screen is open.

## Your recordings stay on the phone

Each recording is saved on the phone, with its audio.

- If a recording couldn't be transcribed, nothing is lost. Try again later.
- If a transcript came out wrong, you can transcribe it again from the same audio.

Tap ⋮ on a recording for these:

- **Copy**: copies the transcript.
- **Retry**, or **Transcribe again**: sends the saved audio to the server again.
- **Export WAV**: shares the audio as a WAV file.
- **Discard**: deletes the recording from the phone.

The app keeps up to 10 MB of audio. The oldest audio goes first.

- Audio that isn't transcribed yet is never deleted to make room.
- **Audio stored** shows how much is used now.

(the-watch)=

## The watch

```{warning}
This part hasn't been tested on a real watch yet.
```

The watch app records on a Wear OS watch, and sends the audio to the phone over Bluetooth. The phone sends it on to the server.

- The watch itself never uses the internet.
- Its recordings show up in the phone app, like any other recording.

To set it up:

1. Install the Android app on the phone, and pair it with a server.
2. Install `wear-debug.apk` on the watch.
   - Download `vxbeamer-watch-relay-wear-debug` from the same workflow run, or build it.
   - Install it with `adb`, over Wi-Fi or a USB dock.
3. On the watch, tap **Record** to start. Tap **Stop** to stop.
