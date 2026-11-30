# Choosing models

A server transcribes with **model configurations**: a vendor, a model, and any post-processing applied to its output. The {doc}`catalogue <../models/configurations>` lists every configuration, what credentials it needs, and how they compare.

Two settings decide which ones a server uses.

## The default

Recordings use the default configuration unless the client asks for another. Set it outright with `ASR_CONFIGURATION`:

```
ASR_CONFIGURATION=qwen-omni/qwen3.5-omni-flash-realtime-2026-03-15
```

Without it, the default is derived from the older `ASR_PROVIDER` and `ASR_MODEL` variables: the provider (`qwen` when unset) with its own default model, or the model `ASR_MODEL` names. When `GROQ_API_KEY` is set and that model has a `+groq` configuration, the default is the `+groq` one.

The server refuses to start if `ASR_CONFIGURATION`, `ASR_PROVIDER` or `ASR_MODEL` names something it does not know, so a typo cannot quietly pick the wrong model.

## What clients may select

Clients can ask for any configuration the server serves, which is how the web app compares models side by side. By default a server serves every configuration it holds credentials for, plus the default. Set `ASR_CONFIGURATIONS` to a comma-separated list to serve only those:

```
ASR_CONFIGURATIONS=qwen-omni/qwen3.5-omni-flash-realtime-2026-03-15,xai/grok-voice-transcribe-2.0
```

The default is always served, whether or not it is in the list.

`mock/mock` needs no credentials, so without `ASR_CONFIGURATIONS` it is always selectable. It returns a fixed transcript and costs nothing, which makes it useful for checking that a client works.

```{seealso}
- {doc}`../models/configurations`
- {doc}`configuration`
```
