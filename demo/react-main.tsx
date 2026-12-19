import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DigitalEarth } from "../src/react.ts";
import assetUrl from "../assets/geography/runtime/land-particles.bin?url";

const root = createRoot(document.getElementById("root")!);
root.render(
  <StrictMode>
    <DigitalEarth
      config={{ assetUrl, preset: "cyber-cyan", rotation: { speed: 0.075 } }}
      onError={(error) => console.error(error)}
    />
  </StrictMode>,
);
(window as unknown as { __dneFixture: string }).__dneFixture = "react";
