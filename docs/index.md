# vxbeamer

vxbeamer is a self-hosted, personal speech transcriber with a real-time web interface.

I speak into my phone. The voice message is instantly transcribed. Then I can swipe on my phone to beam the transcription to my laptop. [Watch the demo video](https://github.com/user-attachments/assets/ff6188ed-3d5c-4d0d-bbf1-a39916091e2a).

## Overview

For most of my transcription needs, I use [Google Gemini](https://ai.google.dev/gemini-api/docs/audio) (through the [@lsnr](https://dt.in.th/Lsnr) LINE bot) as it provides the highest accuracy. However, it comes with high latency, which makes it somewhat frustrating to use for voice typing scenarios. _(It has very high throughput though, e.g., 15 minutes of audio content can be transcribed in less than 20 seconds.)_

vxbeamer uses a different workflow: It uses [Qwen3.5 Omni](https://qwen.ai/blog?id=qwen3.5-omni) [Realtime](https://www.alibabacloud.com/help/en/model-studio/realtime) (via [Alibaba Cloud Model Studio](https://modelstudio.alibabacloud.com/)) to transcribe speech in real-time. This trades some accuracy for significantly faster feedback.

The frontend is a PWA that can be added to the home screen. Tap the record button to transcribe, swipe right to broadcast a transcription as an event (for custom integrations), and swipe left to delete it.

This project is primarily for personal use and is not designed to be particularly flexible. That said, it is documented here.

## How it fits together

```{image} images/architecture.png
:alt: vxbeamer architecture diagram including desktop app
```

vxbeamer has five parts:

- **The server** (`apps/backend`) does the transcribing.
  - You host it yourself. There's no public instance.
- **The web app** (`apps/website`) records your voice and shows the transcripts.
  - There's one hosted copy, at [vxbeamer.vercel.app](https://vxbeamer.vercel.app).
  - It connects to whichever server you pair it with.
- **The Android app** (`apps/watch`) records from an Android phone, or from a Wear OS watch.
  - It does the same job as the web app.
  - See {doc}`use/android`.
- **The models** are speech-recognition models from several vendors.
  - We try them against each other.
  - A server can offer several of them.
  - The web app can compare them on the same recording.
- **`vxasr`** (`packages/vxasr`) is the library inside the server that talks to the vendors.
  - It's published on npm, so you can use it in other projects.

## Where to start

Pick the one that sounds like you.

{doc}`Using vxbeamer <use/index>`
: You want to record and transcribe. Get access to a server, pair the web app, and start talking.

{doc}`Running a server <server/index>`
: You want to host vxbeamer for yourself, or for people you know.

{doc}`Building a client <protocol/index>`
: You want your own code to send audio to a vxbeamer server, or to act on its transcripts.

{doc}`Models <models/index>`
: You want to know which speech-recognition models vxbeamer can use, and how they compare.

{doc}`The vxasr library <vxasr/index>`
: You want vxbeamer's speech-recognition clients in another project, without the server.

The code lives at [dtinth/vxbeamer](https://github.com/dtinth/vxbeamer).

```{toctree}
:caption: Use
:maxdepth: 2

use/index
```

```{toctree}
:caption: Run a server
:maxdepth: 2

server/index
```

```{toctree}
:caption: Build a client
:maxdepth: 2

protocol/index
```

```{toctree}
:caption: Models
:maxdepth: 2

models/index
```

```{toctree}
:caption: Library
:maxdepth: 2

vxasr/index
```

```{toctree}
:caption: Decisions
:maxdepth: 1

adr/index
```
