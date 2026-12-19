import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@rbxts\/three-rbx$/, replacement: path.resolve(__dirname, "../../src/index.ts") },
      { find: "@rbxts/services", replacement: path.resolve(__dirname, "../../tests/rbx-mock.ts") },
    ],
  },
  test: {
    environment: "node",
    setupFiles: [path.resolve(__dirname, "../../tests/setup.ts")],
    include: ["tests/**/*.test.ts"],
  },
});