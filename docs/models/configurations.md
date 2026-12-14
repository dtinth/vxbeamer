# Model configurations

This page lists every configuration `vxasr` ships. For each one, you'll see what it needs and how it compares to the others.

A server picks from these. See {doc}`../server/models`.

A configuration is three things:

- a provider
- a model
- the post-processing chain applied to it

Post-processing is part of what a configuration _is_. It's not a flag you set on a request.

- So a model on its own and the same model with Groq formatting are two separate configurations.
- You can select either one.
- You can compare them on equal terms.

| Configuration id                                   | Needs                                         |
| -------------------------------------------------- | --------------------------------------------- |
| `qwen/qwen3-asr-flash-realtime-2025-10-27`         | `DASHSCOPE_API_KEY`                           |
| `qwen/qwen3-asr-flash-realtime-2025-10-27+groq`    | `DASHSCOPE_API_KEY`, `GROQ_API_KEY`           |
| `qwen/qwen3-asr-flash-realtime-2026-02-10`         | `DASHSCOPE_API_KEY`                           |
| `qwen/qwen3-asr-flash-realtime-2026-02-10+groq`    | `DASHSCOPE_API_KEY`, `GROQ_API_KEY`           |
| `qwen-omni/qwen3.5-omni-flash-realtime-2026-03-15` | `DASHSCOPE_API_KEY`                           |
| `qwen-omni/qwen3.5-omni-plus-realtime-2026-03-15`  | `DASHSCOPE_API_KEY`                           |
| `qwen-omni/qwen3-omni-flash-realtime-2025-12-01`   | `DASHSCOPE_API_KEY`                           |
| `qwen-omni/qwen3.8-omni-flash-realtime`            | `DASHSCOPE_API_KEY`, `DASHSCOPE_WORKSPACE_ID` |
| `qwen-audio/qwen-audio-3.1-asr-flash-message`      | `DASHSCOPE_API_KEY`, `DASHSCOPE_WORKSPACE_ID` |
| `qwen-audio/qwen-audio-3.1-asr-flash-streaming`    | `DASHSCOPE_API_KEY`, `DASHSCOPE_WORKSPACE_ID` |
| `byteplus/bigmodel_nostream`                       | `BYTEPLUS_API_KEY`                            |
| `byteplus/bigmodel_nostream+groq`                  | `BYTEPLUS_API_KEY`, `GROQ_API_KEY`            |
| `openai/gpt-live-transcribe`                       | `OPENAI_API_KEY`                              |
| `xai/grok-voice-transcribe-2.0`                    | `XAI_API_KEY`                                 |
| `elevenlabs/scribe_v2_realtime`                    | `ELEVENLABS_API_KEY`                          |
| `iapp/chinda-asr-realtime-v1`                      | `IAPP_API_KEY`                                |
| `openrouter/microsoft/mai-transcribe-2`            | `OPENROUTER_API_KEY`                          |
| `openrouter/meta/muse-voice-transcribe-1.0`        | `OPENROUTER_API_KEY`                          |
| `openrouter/microsoft/mai-transcribe-1.5`          | `OPENROUTER_API_KEY`                          |
| `openrouter/google/gemini-3.5-transcribe`          | `OPENROUTER_API_KEY`                          |
| `paxa/paxa-stt-lite-v1-preview`                    | `PAXA_API_KEY`                                |
| `paxa/paxa-stt-lite-realtime-v1-preview`           | `PAXA_API_KEY`                                |
| `meta/muse-voice-transcribe-1.0`                   | `META_API_KEY`                                |
| `gemini/gemini-3.5-transcribe-live`                | `GEMINI_API_KEY`                              |
| `gemini/gemini-transcribe-live-1`                  | `GEMINI_API_KEY`                              |
| `ai-gateway/microsoft/mai-transcribe-2-streaming`  | `AI_GATEWAY_API_KEY`                          |
| `mock/mock`                                        | nothing                                       |

## Why ids are pinned

Most Qwen model ids are dated snapshots, not floating ones.

- The vendor repoints undated ids without notice.
- That would make a vote name a moving target.

There are three exceptions, because the vendor lists them with no snapshot id yet:

- `qwen-omni/qwen3.8-omni-flash-realtime`
- the two `qwen-audio/*` ids

## Notes on each vendor

### Qwen Omni

The Qwen Omni models don't need a `+groq` variant.

- Their output is already well-formatted.
  - Thai words come out in Thai.
  - Product names come out in Latin letters.
- That's exactly what Groq formatting was tidying up for the plain ASR models.
- Running Groq on top of Omni's output measurably added nothing.

### BytePlus

BytePlus has two modes, at two endpoints. Only `bigmodel_nostream` accepts a language.

- The bi-directional `bigmodel` mode covers Mandarin, English and a few Chinese dialects. Nothing else.
  - On any other language, it returns confident nonsense.
- That's why only `bigmodel_nostream` is offered as a configuration.
- The provider still serves `bigmodel`, for deployments in those languages.

Set `BYTEPLUS_LANGUAGE`, for example to `th-TH`.

- If you don't, BytePlus falls back to that same Chinese/English default set.

`bigmodel_nostream` only returns results after 15 s of audio, or after the final packet.

- So it gives few or no partial transcripts.
- It's tuned for accuracy, not low latency.

### OpenRouter

OpenRouter works differently from every other provider here.

- It's a batch HTTP endpoint, not a live socket.
- It fans out to many backing vendors, under one key.
- The whole clip is sent as one file, once recording stops.
  - So there's no partial transcript.

Four models are declared. Each one was tried live on the same test recording.

- `microsoft/mai-transcribe-2` is the default.
  - When the three were finally timed against each other, not just compared on transcript, it was the fastest and the cheapest.
  - Its transcript matched the best of them.
- `meta/muse-voice-transcribe-1.0` was the default before that, on transcript quality.
  - Then it turned out to be four times slower than the others.
- `microsoft/mai-transcribe-1.5` was the original pick, from a comparison of 19 models.
- `google/gemini-3.5-transcribe` is the Gemini model described below, called as a batch request.

### Meta

The `meta` provider talks to that same `muse-voice-transcribe-1.0` model directly.

- It uses Meta's own realtime WebSocket endpoint, instead of OpenRouter's batch wrapper.
- So it's the only configuration of this model that actually streams partial transcripts.

It was tried live on the same test recording. Compared with the OpenRouter route for the same model:

- The transcript came back slightly less accurate, on that one clip.
- Usage is billed in whole seconds, rounded up.
  - OpenRouter bills a fractional cost instead.

So it's a real tradeoff, not a strict upgrade. That's why both configurations are kept.

### Paxa Labs

Paxa Labs is a batch endpoint too.

- But it takes JSON, with the audio base64-encoded.
- It doesn't use a multipart upload.

Of all the models compared on the same test recordings, it's the only one that needed no instruction to behave.

- No filler tags.
- No spaces inserted between Thai words.
- No English translated into Thai.
- Byte-identical output across repeated runs of every clip.

It costs roughly four times `mai-transcribe-2`, for near-identical speed. So it's offered alongside, not as a default.

By default, the vendor spells numbers out as spoken. Set `PAXA_CONVENTION=written` to change how it writes things:

- Numbers come out as digits.
- It uses the Thai repetition mark.

`paxa/paxa-stt-lite-realtime-v1-preview` is Paxa's realtime WebSocket.

- The vendor detects the end of speech.
  - So the final transcript arrives about 55 ms after the recording ends.
- It costs 1.5 times the batch rate.
- You're charged for the whole connection, silence included.

### Gemini

Gemini 3.5 Transcribe is offered two ways.

- **Through OpenRouter**, it's a batch call.
  - It's accurate and cheap.
  - But it takes 4–6 s per request, whatever the clip length.
- **The `gemini` provider** uses the Live model instead.
  - It runs in push-to-talk mode, with smart transcription. That removes fillers and false starts.
  - Partial transcripts come about every 0.5 s.
  - The final one comes 0.3–0.6 s after the audio ends.
  - A Live session can stream for 10 minutes at most.

One caveat, from tests on clips joined from separate recordings:

- Push-to-talk with smart transcription sometimes dropped a later sentence.

`gemini/gemini-transcribe-live-1` is the newer Live model, released in December 2026.

- Google calls it a drop-in upgrade, on the same Live API. So it runs the same way as 3.5.
- It costs about $0.38 per hour of audio, against $0.54 for 3.5.
- It hasn't been tried live yet. Both are offered, so they can be compared.

### Vercel AI Gateway

`ai-gateway/microsoft/mai-transcribe-2-streaming` is the streaming version of MAI-Transcribe-2.

- It's only offered through the Vercel AI Gateway.
- It's reached with the AI SDK's `experimental_streamTranscribe`.
- Partial transcripts come about every 0.3 s.
- The final one comes 0.33–0.49 s after the audio ends.
- On clips with pauses between sentences, it kept every sentence.
- It costs $0.54 per hour of audio.

## Using ids in a URL

Ids contain `+`. In a query string, `+` decodes to a space.

- So clients must URL-encode ids.
- `URLSearchParams` does this for you.

Several ids also contain `/`, for example `openrouter/microsoft/mai-transcribe-1.5`.

- That needs no special handling in a query string value.

## Which configurations are selectable

By default, a configuration is selectable once the environment has every credential it needs.

- `mock/mock` needs none, so it's always selectable.
- Set `ASR_CONFIGURATIONS` to pin the list down yourself.

Some requests get closed before any message is created:

- If a request names an unknown or disabled configuration, it's closed with code `1008`.
- If it names one whose credentials are missing, it's closed with `1011`.
  - That's a server misconfiguration.

A client can ask a running server which of these it serves. See {doc}`../protocol/evaluation`.
