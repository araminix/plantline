import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { withTileOrigins } from "./src/layout/tiles";

// The CAD reader's start file, dotnet.js, keeps its name from build to build but names the reader's other files by
// their content. A browser that kept the dotnet.js of the last deploy would ask for files that are gone, so the app
// asks for it by its content (cad.worker.ts): another build is another address, never an old copy.
const cadStart = new URL("./public/cad/_framework/dotnet.js", import.meta.url);
process.env.VITE_CAD_VERSION = existsSync(cadStart) ? createHash("sha256").update(readFileSync(cadStart)).digest("hex").slice(0, 12) : "dev";

// BASE_PATH is "/plantline/" on GitHub Pages (set by the workflow) and "/" everywhere else.
export default defineConfig({
    base: process.env.BASE_PATH ?? "/",
    // The map's tile servers go into the page's Content Security Policy from src/layout/tiles.ts
    plugins: [react(), { name: "tile-origins", transformIndexHtml: (html) => withTileOrigins(html) }],
    worker: { format: "es" },
    test: {
        environment: "jsdom",
        include: ["src/**/*.test.{ts,tsx}"],
    },
});
