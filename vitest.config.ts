// Configure Vitest to run tests in an environment emulating Cloudflare Workers.
//
// In principle, we shouldn't need this. At the time of writing, none of the code
// we want to test interacts with the Workers environment.
// But without this, Vitest seems to completely hang for some reason.

import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
    }),
  ],
});
