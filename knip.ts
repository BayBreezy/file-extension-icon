import type { KnipConfig } from "knip";

const config: KnipConfig = {
  project: ["src/**/*.ts", "cli/**/*.ts", "scripts/**/*.ts"],
  ignoreBinaries: ["ni", "nr"],
};

export default config;
