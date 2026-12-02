# Models

Trying out speech-recognition models is at the heart of vxbeamer.

- Vendors keep releasing new realtime models.
- They differ a lot on Thai speech mixed with English words.
- None of them gives the same result every time.

So there's never a final answer to "which model is best". This section covers the models vxbeamer can use, and what we've learned from testing them.

## A configuration is what you pick

You don't pick a model directly. You pick a **model configuration**. It has three parts:

- a vendor, like `qwen` or `xai`
- a model from that vendor
- any post-processing done on the output (optional)

It's written as `provider/model`, or `provider/model+post` when there's post-processing. For example:

- `qwen/qwen3-asr-flash-realtime-2026-02-10` is the model on its own.
- `qwen/qwen3-asr-flash-realtime-2026-02-10+groq` is the same model, with Groq cleaning up the text.
  - These two are separate configurations.
  - You can compare them against each other, like any other two.

Models are pinned to a dated version whenever the vendor offers one.

- That way, a configuration can't start giving different results on its own.
- It only changes when we change the code.

{doc}`../adr/0001-model-configuration-is-the-unit` explains why it works this way.

## From a vendor to your phone

1. **Wired in.** Each vendor becomes a provider in `vxasr`.
   - Each model becomes a configuration in its catalogue (`packages/vxasr/src/builtin.ts`).
2. **Tried.** The `vxasr` CLI runs a configuration on a test recording.
   - It sends the audio at real speed, without a server or browser.
   - Whatever comes back goes into the {doc}`vendor notes <vendor-notes>`, unedited.
3. **Served.** A server offers every configuration it has credentials for.
   - One of them is the default. See {doc}`../server/models`.
4. **Compared in use.** In the web app, you can replay a recording through other configurations, and pick the best transcript. See {ref}`usage`.
   - If the server has a storage bucket, each pick is saved as a vote.
   - You can also choose to save the recording with it.
   - Over many recordings, the votes show which models do better.

## In this section

{doc}`configurations`
: Every configuration, the credentials it needs, and how they compare.

{doc}`vendor-notes`
: Raw results from running each model on the same recording. No rankings.

```{toctree}
:hidden:

configurations
vendor-notes
```
