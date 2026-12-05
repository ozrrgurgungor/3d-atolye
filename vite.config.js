import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const siteDir = resolve(rootDir, "3d-atolye");

export default defineConfig({
    root: siteDir,
    base: "/3d-atolye/",

    server: {
        host: "0.0.0.0",
        port: 5173,
        strictPort: true
    },

    build: {
        outDir: resolve(rootDir, "dist"),
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(siteDir, "index.html"),
                admin: resolve(siteDir, "admin.html")
            }
        }
    }
});
