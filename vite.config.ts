import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

const isTest = Boolean(process.env.VITEST);

// The server reads its settings from process.env, which Vite does not fill in.
// Variables that are already set win over the file.
if (!isTest && existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  // Unit tests need neither the framework plugin nor its type generation.
  plugins: isTest ? [] : [tailwindcss(), reactRouter()],
  resolve: {
    alias: { "~": fileURLToPath(new URL("./app", import.meta.url)) },
  },
  test: {
    // Without a database URL, tests can never reach a real database.
    env: { DEMO_MODE: "true", DATABASE_URL: "" },
    coverage: {
      provider: "v8",
      include: ["app/.server/**/*.ts", "app/lib/**/*.ts"],
      reporter: ["text", "html"],
    },
  },
});
