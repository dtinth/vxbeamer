# vxbeamer

vxbeamer is a self-hosted, personal speech transcriber with a real-time web interface.

## Demo (how I use it)

I speak into my phone. The voice message is instantly transcribed. Then I can swipe on my phone to beam the transcription to my laptop.

[vxbeamer.webm](https://github.com/user-attachments/assets/ff6188ed-3d5c-4d0d-bbf1-a39916091e2a)

## Overview

For most of my transcription needs, I use [Google Gemini](https://ai.google.dev/gemini-api/docs/audio) (through the [@lsnr](https://dt.in.th/Lsnr) LINE bot) as it provides the highest accuracy. However, it comes with high latency, which makes it somewhat frustrating to use for voice typing scenarios. _(It has very high throughput though, e.g., 15 minutes of audio content can be transcribed in less than 20 seconds.)_

vxbeamer uses a different workflow: It uses [Qwen3.5 Omni](https://qwen.ai/blog?id=qwen3.5-omni) [Realtime](https://www.alibabacloud.com/help/en/model-studio/realtime) (via [Alibaba Cloud Model Studio](https://modelstudio.alibabacloud.com/)) to transcribe speech in real-time. This trades some accuracy for significantly faster feedback.

The frontend is a PWA that can be added to the home screen. Tap the record button to transcribe, swipe right to broadcast a transcription as an event (for custom integrations), and swipe left to delete it.

This project is primarily for personal use and is not designed to be particularly flexible. That said, the setup is documented.

## Documentation

The documentation is at **<https://docs.dt.in.th/vxbeamer>** (source in [`docs/`](docs/)):

- [Using vxbeamer](https://docs.dt.in.th/vxbeamer/use/index.html): getting access to a server, pairing the web app, recording
- [Running a server](https://docs.dt.in.th/vxbeamer/server/index.html): deploying, sign-in and pairing, choosing models, configuration
- [Building a client](https://docs.dt.in.th/vxbeamer/protocol/index.html): the protocol the server speaks
- [Models](https://docs.dt.in.th/vxbeamer/models/index.html): the speech-recognition models vxbeamer can use, how they compare, and the vendor notes
- [The `vxasr` library](https://docs.dt.in.th/vxbeamer/vxasr/index.html): the speech-recognition clients behind the server, for use in other projects

Development notes live next to the code: [backend](apps/backend/README.md), [website](apps/website/README.md), [desktop](apps/desktop/README.md), [Android and Wear OS](apps/watch/README.md), [`vxasr`](packages/vxasr/README.md).

To preview them locally, run `thdocs dev` (see [thdocs](https://github.com/dtinth/thdocs)).

## Costs & Stats

![Cost per hour of audio — $0.1448, 47,996 words per dollar](./stats.svg)
