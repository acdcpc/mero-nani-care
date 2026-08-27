import { defineConfig } from "vitest/config";
import { config } from "dotenv";

// Load the app's .env for tests without letting it override real environment
// variables (same priority rule as scripts/load-env.js).
config({ path: ".env" });

export default defineConfig({
  test: { environment: "node" },
});
