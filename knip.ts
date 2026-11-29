import type { KnipConfig } from "knip";

const config: KnipConfig = {
  project: ["src/**/*.ts", "cli/**/*.ts"],
  ignoreBinaries: ["ni", "nr"],
};

export default config;
