import { defineConfig } from "vitest/config"
import { cloudflareTest } from "@cloudflare/vitest-plugin"

export default defineConfig({
  plugins: [cloudflareTest({})],
  test: {
    // Only pick up unit/integration tests in test/; Playwright tests live in tests/.
    include: ["test/**/*.test.ts"],
  },
})
