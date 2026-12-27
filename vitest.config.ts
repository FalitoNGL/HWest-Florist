import "dotenv/config";
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./", import.meta.url)),
        },
    },
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        // Tes integrasi memakai satu database dev; jalankan berurutan agar tidak saling ganggu.
        fileParallelism: false,
        testTimeout: 20000,
        hookTimeout: 30000,
    },
});
