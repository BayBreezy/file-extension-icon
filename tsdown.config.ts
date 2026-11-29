import { defineConfig } from "tsdown";

export default defineConfig([
  // Library: one entry per import path. Shared code and icon data are split
  // into chunks, so "./material" and "./vsi" only load their own theme.
  // react and vue are peerDependencies, so they stay external.
  {
    entry: {
      index: "./src/index.ts",
      material: "./src/material.ts",
      vsi: "./src/vsi.ts",
      react: "./src/react.ts",
      vue: "./src/vue.ts",
    },
    clean: true,
    format: ["cjs", "esm"],
    dts: true,
    minify: true,
    sourcemap: false,
  },
  // CLI: CJS only (that's what `bin` points to). It reuses the library build
  // via `require("../index.cjs")` instead of bundling a second copy of the icons.
  {
    entry: { index: "./cli/index.ts" },
    outDir: "dist/cli",
    format: ["cjs"],
    dts: false,
    minify: true,
    // The CLI's own runtime deps (prompts, commander, clipboard, colors) are
    // devDependencies and intentionally bundled.
    deps: { onlyBundle: false },
    plugins: [
      {
        name: "use-library-build",
        resolveId(source) {
          if (/^\.\.\/src\/index(\.js)?$/.test(source)) {
            return { id: "../index.cjs", external: true };
          }
        },
      },
    ],
  },
]);
