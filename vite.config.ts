import { resolve } from "node:path";
import { defineConfig } from "vite";

const external = [
  "three",
  /^three\//,
  "react",
  /^react\//,
  "react-dom",
  /^react-dom\//,
  "@react-three/fiber",
  "@react-three/drei",
];

export default defineConfig({
  root: "demo",
  build: {
    outDir: "../dist-demo",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: resolve(process.cwd(), "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external,
    },
  },
  server: {
    host: "127.0.0.1",
    port: 4173,
  },
});
