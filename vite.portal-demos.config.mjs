import { defineConfig } from "vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: resolve(__dirname, "portal-demos-src"),
  base: "/portal-demos/",
  publicDir: resolve(__dirname, "portal-demos-src/public"),
  define: {
    __APP_BUILD_ID__: JSON.stringify("demo"),
  },
  build: {
    outDir: resolve(__dirname, "public/portal-demos"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        admin: resolve(__dirname, "portal-demos-src/admin.html"),
        delivery: resolve(__dirname, "portal-demos-src/delivery.html"),
        owner: resolve(__dirname, "portal-demos-src/owner.html"),
      },
    },
  },
});
