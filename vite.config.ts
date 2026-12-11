// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv, type Plugin } from "vite";

const loadLocalServerSecrets: Plugin = {
  name: "ikamba-local-server-secrets",
  config(_config, { command, mode }) {
    if (command !== "serve") return;
    const localEnvironment = loadEnv(mode, process.cwd(), "");
    const serverSecretNames = [
      "CMS_LOGIN_USERNAME",
      "CMS_LOGIN_PASSWORD",
      "CMS_SESSION_SECRET",
      "GEMINI_API_KEY",
      "GEMINI_MODEL",
      "DATABASE_URL",
    ] as const;
    for (const name of serverSecretNames) {
      if (process.env[name] === undefined && localEnvironment[name] !== undefined) {
        process.env[name] = localEnvironment[name];
      }
    }
  },
};

export default defineConfig({
  vite: { plugins: [loadLocalServerSecrets] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
