import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    // `src/audio.ts` is its own entry so a browser can import `vxasr/audio` for
    // `writeWav` without dragging in the providers — and therefore `ws` and
    // `groq-sdk`, which do not belong in a frontend bundle.
    entry: ["src/index.ts", "src/cli.ts", "src/audio.ts"],
    // Vite+ 1.x builds declarations with tsgo only on TypeScript 7.1+. This
    // package is on TypeScript 5, so declarations use its own `tsc`.
    dts: {
      generator: "tsc",
    },
    exports: true,
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {},
});
