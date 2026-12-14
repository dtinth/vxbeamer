# vxbeamer website

The vxbeamer web app: a React PWA, deployed statically. The hosted instance at [vxbeamer.vercel.app](https://vxbeamer.vercel.app) connects to whichever backend it is paired with.

How to use it is in the [documentation](https://docs.dt.in.th/vxbeamer/).

## Development

From the repository root:

```bash
vp install
vp run dev:frontend
```

Run the [backend](../backend) alongside it, then pair the two: open the backend's `/pair` page and paste the pairing link into the web app's Settings.
