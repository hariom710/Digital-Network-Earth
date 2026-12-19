import { Canvas } from "@react-three/fiber";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DigitalEarthScene } from "../src/react.ts";
import assetUrl from "../assets/geography/runtime/land-particles.bin?url";

const root = createRoot(document.getElementById("root")!);
root.render(
  <StrictMode>
    <Canvas
      camera={{ fov: 42, position: [0, 0.15, 3.15], near: 0.1, far: 100 }}
      gl={{ alpha: true }}
    >
      <DigitalEarthScene config={{ assetUrl, preset: "violet" }} />
    </Canvas>
  </StrictMode>,
);
(window as unknown as { __dneFixture: string }).__dneFixture = "r3f";
