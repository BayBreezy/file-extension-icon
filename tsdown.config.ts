import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: ["./src/index.ts"],
    clean: true,
    format: ["cjs", "esm"],
    dts: true,
    minify: true,
    sourcemap: false,
  },
  {
    entry: ["./cli/index.ts"],
    outDir: "dist/cli",
    format: ["cjs", "esm"],
    dts: true,
    minify: true,
  },
]);
