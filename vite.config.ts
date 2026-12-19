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
      entry: {
        index: resolve(process.cwd(), "src/index.ts"),
        react: resolve(process.cwd(), "src/react.ts"),
        standalone: resolve(process.cwd(), "src/standalone/mount.ts"),
      },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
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
