import { mountDigitalEarth } from "../src/index.ts";
import assetUrl from "../assets/geography/runtime/land-particles.bin?url";

const a = document.getElementById("a");
const b = document.getElementById("b");
if (!a || !b) throw new Error("containers missing");
const first = await mountDigitalEarth(a, {
  assetUrl,
  preset: "reference-network",
  rotation: { speed: 0.05 },
});
const second = await mountDigitalEarth(b, {
  assetUrl,
  preset: "emerald",
  rotation: { speed: 0.12, direction: -1 },
});
(
  window as unknown as { __dneInstances: { first: typeof first; second: typeof second } }
).__dneInstances = { first, second };
