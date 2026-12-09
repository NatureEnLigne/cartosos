import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      // `server-only` lève une erreur hors d'un composant serveur React :
      // en test, on le remplace par un module vide pour lire les contenus.
      "server-only": path.resolve(__dirname, "src/test/server-only-stub.ts"),
    },
  },
});
