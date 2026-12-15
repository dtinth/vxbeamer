# Using vxasr from code

`vxasr` is published on npm. So another project can use the same speech-recognition clients the vxbeamer backend uses. You don't need to run the backend.

```bash
npm install vxasr
```

It runs on Node.js, and it's an ES module.

## Transcribe a file

Here's the flow:

1. Pick a {doc}`model configuration <../models/configurations>` by id.
2. Resolve it against an environment that holds its credentials.
3. Stream PCM into the session it creates.

```ts
import { readFileSync } from "node:fs";
import { createDefaultConfigurationCatalogue, readPcm } from "vxasr";

const catalogue = createDefaultConfigurationCatalogue();
const resolution = catalogue.resolve(process.env, "qwen/qwen3-asr-flash-realtime-2026-02-10");
if (!resolution.ok) throw new Error(resolution.error.message);

// A WAV file or headerless PCM, already 16 kHz, 16-bit, mono.
const audio = readPcm(readFileSync("speech.wav"));

const transcript = await new Promise<string>((resolve, reject) => {
  let text = "";
  const session = resolution.provider.createSession({
    onPartial: (partial) => console.error(`… ${partial}`),
    onFinal: (final) => {
      text = final;
    },
    onUsage: (records) => console.error(records),
    onEnd: () => resolve(text),
    onError: reject,
  });

  void (async () => {
    // 100 ms of audio every 100 ms: realtime, as a microphone would.
    for (let offset = 0; offset < audio.pcm.length; offset += 3200) {
      session.sendAudio(audio.pcm.subarray(offset, offset + 3200));
      await new Promise((r) => setTimeout(r, 100));
    }
    session.finish();
  })();
});

console.log(transcript);
```

`resolve()` never throws. When it fails, `error.code` tells you why:

- `unknown_configuration`: the catalogue doesn't have that id.
- `not_configured`: the environment lacks a credential.
  - `error.missing` then lists the variables to set.

The {doc}`configurations page <../models/configurations>` lists every id and what it needs.

- `mock/mock` needs nothing. That's handy in tests.

## Sessions

A provider's `createSession(options)` returns a session. It has three methods:

`sendAudio(chunk)`
: Feed it a `Buffer` of PCM: 16 kHz, 16-bit signed little-endian, mono.
Send it at roughly the pace it was recorded. See below.

`finish()`
: No more audio is coming. The vendor finalises.
Then `onEnd` (or `onError`) follows.

`close()`
: Hang up at once, without waiting for a transcript. Use it to abandon a session.
No callbacks fire after it.

Why pace the audio?

- These are realtime vendors.
- Sending audio faster than realtime isn't a free speed-up.
  - Some vendors return a different transcript.
  - Some hang.
- Billing is per second of audio. So pacing costs nothing.
- A configuration whose `supportsFastDump` is `true` is known to accept faster input.
  - You can see this in `catalogue.list()`.

Why close an abandoned session?

- Vendors cap how many connections an account can hold.
- So close it, rather than leave it open.

The callbacks:

`onPartial(text)`
: The transcript so far. Each call replaces the last.

`onFinal(text)`
: Finished text. Keep the latest one.

`onUsage(records)`
: What was billed, as `{ sku, unitPrice, quantity }` records.
A configuration with post-processing reports its vendor's usage and its post-processor's separately. So add them up.

`onEnd()`, `onError(error)`
: The session finished, or failed.

`createSession` also takes an optional `clientId`.

- Some providers can keep their vendor connection open between sessions. Currently, that's `qwen-omni`.
- Such a provider reuses the connection for the next session with the same `clientId`.
- Make the id unique to the caller.

## Other exports

`createDefaultConfigurationCatalogue().list()`
: Every configuration, with its `id`, `label`, `providerId`, `model`, `postProcessing` and `supportsFastDump`.
Each also has `isConfigured(env)` and `missingConfig(env)`. They check credentials without connecting.

`readPcm(buffer)`, `writeWav(pcm)`
: `readPcm` reads a WAV or raw PCM file, as `{ pcm, seconds, source }`. `writeWav` wraps PCM in a WAV header.
Both are also available as `vxasr/audio`. It has no vendor dependencies. That suits code that only handles audio, such as a browser.

`SAMPLE_RATE`, `BITS_PER_SAMPLE`, `CHANNELS`, `BYTES_PER_SECOND`
: The audio format, as constants.

`useProxyFromEnv()`
: Sends `fetch` calls through the proxy in `HTTPS_PROXY`, `HTTP_PROXY` or `ALL_PROXY`. Call it once at startup.
WebSockets don't need it. They read the same variables on every connect.
SOCKS proxies work too. The {doc}`server's proxy notes <../server/configuration>` have the details.

More is exported too, for code that needs a provider the default catalogue doesn't offer:

- the individual providers: `createQwenProvider`, `createOpenAIProvider` and the rest
- the registry and catalogue builders: `createProviderRegistry`, `createConfigurationCatalogue`, `defineProvider`, `defineDecorator`

Their options are described by the TypeScript types the package ships.

```{seealso}
- {doc}`../models/configurations`
- [The source](https://github.com/dtinth/vxbeamer/tree/main/packages/vxasr)
```
