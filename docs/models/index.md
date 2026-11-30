# Models

Trying speech-recognition models against each other is at the heart of vxbeamer. Vendors keep releasing realtime models, they differ a lot on Thai speech mixed with English terms, and none of them is deterministic, so which model is best is never settled for good. This section covers which models vxbeamer can use and what testing them has shown.

## A configuration is what you pick

The unit is a **model configuration**: a vendor, a model, and any post-processing applied to its output, written `provider/model` or `provider/model+post`. A model on its own and the same model with Groq formatting (`+groq`) are two configurations, compared on equal terms. Models are pinned to dated snapshots wherever the vendor offers one, so a configuration's results cannot change while nothing in the repository does. {doc}`../adr/0001-model-configuration-is-the-unit` records why.

## From a vendor to your phone

1. **Wired in.** Each vendor is a provider in `vxasr`, and each model a configuration declared in its catalogue (`packages/vxasr/src/builtin.ts`).
2. **Tried.** The `vxasr` CLI runs a configuration against a test recording at realtime pacing, with no server or browser involved. What came back is kept, unedited, in the {doc}`vendor notes <vendor-notes>`.
3. **Served.** A server offers every configuration it holds credentials for, and picks one as its default; see {doc}`../server/models`.
4. **Compared in use.** In the web app, a recording can be replayed through other configurations and the best transcript picked; see {ref}`usage`. When the server has a bucket configured, each pick is saved as a vote, and the recording too if the user chooses, to build up evidence across many recordings rather than one.

## In this section

{doc}`configurations`
: Every configuration, the credentials it needs, and how they compare.

{doc}`vendor-notes`
: Raw results from running each model on the same recording, with no rankings.

```{toctree}
:hidden:

configurations
vendor-notes
```
