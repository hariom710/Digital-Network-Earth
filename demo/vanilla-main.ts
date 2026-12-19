import { mountDigitalEarth } from "../src/index.ts";
import assetUrl from "../assets/geography/runtime/land-particles.bin?url";

const container = document.getElementById("earth");
if (!container) throw new Error("container missing");
const handle = await mountDigitalEarth(container, {
  assetUrl,
  preset: "reference-network",
  quality: "balanced",
});
(window as unknown as { __dneVanilla: typeof handle }).__dneVanilla = handle;
