# Choosing models

A server transcribes with **model configurations**. Each one is:

- a vendor
- a model
- any post-processing done on its output

The {doc}`catalogue <../models/configurations>` lists every configuration. It says what credentials each one needs, and how they compare.

Two settings decide which ones a server uses.

## The default

Recordings use the default configuration, unless the client asks for another one. You can set it outright with `ASR_CONFIGURATION`:

```
ASR_CONFIGURATION=qwen-omni/qwen3.5-omni-flash-realtime-2026-03-15
```

Without it, the default comes from the older `ASR_PROVIDER` and `ASR_MODEL` variables:

- The provider is `ASR_PROVIDER`, or `qwen` when that's unset.
- The model is the one `ASR_MODEL` names. If it's unset, it's the provider's own default model.
- Is `GROQ_API_KEY` set, and does that model have a `+groq` configuration? Then the default is the `+groq` one.

The server refuses to start if `ASR_CONFIGURATION`, `ASR_PROVIDER` or `ASR_MODEL` names something it doesn't know. That way, a typo can't quietly pick the wrong model.

## What clients may select

Clients can ask for any configuration the server serves. That's how the web app compares models side by side.

- By default, a server serves every configuration it has credentials for, plus the default.
- To serve only some, set `ASR_CONFIGURATIONS` to a comma-separated list:

```
ASR_CONFIGURATIONS=qwen-omni/qwen3.5-omni-flash-realtime-2026-03-15,xai/grok-voice-transcribe-2.0
```

The default is always served, whether it's in the list or not.

`mock/mock` needs no credentials. So without `ASR_CONFIGURATIONS`, it's always selectable.

- It returns a fixed transcript.
- It costs nothing.
- That makes it handy for checking that a client works.

```{seealso}
- {doc}`../models/configurations`
- {doc}`configuration`
```
