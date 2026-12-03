import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
    base: "/3d-atolye/",

    server: {
        host: "0.0.0.0",
        port: 5173,
        strictPort: true
    },

    build: {
        outDir: "dist",
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, "index.html"),
                admin: resolve(__dirname, "admin/index.html")
            }
        }
    }
});

