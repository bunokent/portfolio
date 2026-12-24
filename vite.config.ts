import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // GSAP ships ESM-only .js files, but its package.json has no
    // "type": "module". When Vite externalizes it, serverless runtimes
    // (e.g. Vercel) load node_modules/gsap/index.js as CommonJS and crash
    // with "Cannot use import statement outside a module". Bundling GSAP
    // into the server build removes the runtime resolution entirely.
    noExternal: ["gsap"],
  },
});
