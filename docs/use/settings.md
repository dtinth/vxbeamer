# Web app settings

Open **Settings** (⚙️) in the web app to change these.

- Each setting is saved in this browser only.
  - Your other devices keep their own settings.

## Wake Lock

Keeps the screen on, so the phone doesn't go to sleep.

Off
: The screen sleeps as usual. This is the default.

On while recording
: The screen stays on until you stop recording.

Always on
: The screen stays on while the web app is open.

The label next to the setting shows whether the lock is **Active** now.

- Some browsers don't support it.
- The browser releases the lock when you switch to another app.
  - **On while recording** takes it again the next time you record.
  - **Always on** doesn't take it back by itself. Tap **Refresh app** to get it again.

## Audio Processing

Lets the browser clean up the microphone input before it's sent.

On
: The browser uses noise suppression, echo cancellation and automatic gain control. This is the default.

Off
: The server gets the raw microphone input.

Try **Off** if quiet words get cut, or if the browser changes your voice too much.

## Auto copy

Copies each transcript to the clipboard when it finishes.

Off
: Nothing is copied unless you tap a transcript. This is the default.

Copy my transcripts when they finish
: Each finished transcript is copied.

It only copies recordings made on this device.

- Transcripts from your other devices show up in the list too.
- They're never copied by themselves.

Holding Space always copies when you let go, whatever this is set to.

## Transcript history

How many transcripts the list shows.

Show all
: Every transcript. This is the default.

Latest 10 only
: Only the 10 newest.

It only changes what's on the screen. Nothing is deleted.

## Recording button

The size of the record button.

Default
: The large button.

Small
: A smaller button, so more of the list fits on the screen.

Hidden
: No button. Use this when the web app is only there to show transcripts, for example on a second screen.

With the button hidden, the rest still works:

- Keyboard shortcuts. See {ref}`recording <usage-recording>`.
- The wake lock.

## Signed in

When the web app is paired, this shows:

- your name
- the server's address
- your user id. Tap it to copy it.

**Sign out** forgets the pairing on this device. To use the server again, get a new pairing link. See {ref}`getting access <usage-access>`.

When the web app isn't paired, this part shows **Pair with a link** instead.

- If you were paired before, it also shows **Get a new pairing link from** your last server.
  - It opens that server's pairing page. See {ref}`getting access <usage-access>`.

## Refresh app

Reloads the web app. Use it to pick up a new version of the web app.
