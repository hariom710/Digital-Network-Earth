import { resolve } from "node:path";
import { defineConfig } from "vite";

/** Production library build. Demo/preview build remains in vite.config.ts. */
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
  root: process.cwd(),
  build: {
    outDir: "dist",
    emptyOutDir: false,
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
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name]-[hash].js",
      },
    },
  },
});
