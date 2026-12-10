import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL(".", import.meta.url)),
        },
    },
    server: {
        allowedHosts: ["localhost", "balmy-pasted-leggings.ngrok-free.dev"],
        port: 3000,
        proxy: {
            "/api": "http://localhost:3001",
        },
    },
});
