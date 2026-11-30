# Using vxasr from code

`vxasr` is published on npm, so another project can use the same speech-recognition clients the vxbeamer backend does, without running the backend:

```bash
npm install vxasr
```

It runs on Node.js and is an ES module.

## Transcribe a file

Pick a {doc}`model configuration <../models/configurations>` by id, resolve it against an environment that holds its credentials, and stream PCM into the session it creates:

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

`resolve()` never throws. When it fails, `error.code` is `unknown_configuration` for an id the catalogue does not have, or `not_configured` when the environment lacks a credential; `error.missing` then lists the variables to set. The {doc}`configurations page <../models/configurations>` lists every id and what it needs, and `mock/mock` needs nothing, which is handy in tests.

## Sessions

A provider's `createSession(options)` returns a session with three methods:

`sendAudio(chunk)`
: Feed a `Buffer` of PCM: 16 kHz, 16-bit signed little-endian, mono. Send it at roughly the pace it was recorded. These are realtime vendors, and audio sent faster than realtime is not a free speed-up: some return a different transcript and some hang. Billing is per second of audio, so pacing costs nothing. A configuration whose `supportsFastDump` is `true` (see `catalogue.list()`) is known to accept faster input.

`finish()`
: No more audio is coming. The vendor finalises, and `onEnd` (or `onError`) follows.

`close()`
: Hang up at once, without waiting for a transcript. Use it to abandon a session. Vendors cap how many connections an account can hold, so an abandoned session should be closed rather than left open. No callbacks fire after it.

The callbacks:

`onPartial(text)`
: The transcript so far. Each call replaces the last.

`onFinal(text)`
: Finished text. Keep the latest one.

`onUsage(records)`
: What was billed, as `{ sku, unitPrice, quantity }` records. A configuration with post-processing reports its vendor's usage and its post-processor's separately, so add them up.

`onEnd()`, `onError(error)`
: The session finished, or failed.

`createSession` also takes an optional `clientId`. A provider that can keep its vendor connection open between sessions (currently `qwen-omni`) reuses it for the next session with the same `clientId`. Make the id unique to the caller.

## Other exports

`createDefaultConfigurationCatalogue().list()`
: Every configuration with its `id`, `label`, `providerId`, `model`, `postProcessing` and `supportsFastDump`, plus `isConfigured(env)` and `missingConfig(env)` to check credentials without connecting.

`readPcm(buffer)`, `writeWav(pcm)`
: Read a WAV or raw PCM file (`{ pcm, seconds, source }`), and wrap PCM in a WAV header. Also available as `vxasr/audio`, which has no vendor dependencies, for code that only handles audio, such as a browser.

`SAMPLE_RATE`, `BITS_PER_SAMPLE`, `CHANNELS`, `BYTES_PER_SECOND`
: The audio format, as constants.

The individual providers (`createQwenProvider`, `createOpenAIProvider` and the rest) and the registry and catalogue builders (`createProviderRegistry`, `createConfigurationCatalogue`, `defineProvider`, `defineDecorator`) are exported too, for code that needs a provider the default catalogue does not offer. Their options are described by the TypeScript types the package ships.

```{seealso}
- {doc}`../models/configurations`
- {doc}`../models/vendor-notes`
- [The source](https://github.com/dtinth/vxbeamer/tree/main/packages/vxasr)
```
