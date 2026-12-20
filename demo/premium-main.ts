import {
  mountDigitalEarth,
  type DigitalEarthConfig,
  type StandaloneEarthHandle,
} from "../src/index.ts";
import particlesUrl from "../assets/geography/runtime/land-particles.bin?url";

const element = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing element #${id}`);
  return found as T;
};

const container = element<HTMLDivElement>("earth");
const status = element<HTMLDivElement>("status");
const errorBox = element<HTMLDivElement>("error");
const codeBox = element<HTMLElement>("code");

const val = (id: string): string => element<HTMLInputElement>(id).value;
const checked = (id: string): boolean => element<HTMLInputElement>(id).checked;
const num = (id: string): number => Number(val(id));
const out = (id: string, value: string): void => {
  element<HTMLOutputElement>(id).textContent = value;
};

const EXAMPLES: Record<string, string> = {
  vanilla: `import { mountDigitalEarth } from "digital-network-earth";

const handle = await mountDigitalEarth(container, {
  preset: "reference-network",
  quality: "balanced",
  background: { enabled: true, mode: "transparent", starDensity: 0.6 },
});
handle.updateConfig({ quality: "high" });
handle.dispose();`,
  react: `import { DigitalEarth } from "digital-network-earth/react";

<DigitalEarth
  config={{
    preset: "reference-network",
    quality: "high",
    rotation: { enabled: true, speed: 0.075 },
    background: { enabled: true, starDensity: 0.6 },
  }}
/>`,
  r3f: `import { Canvas } from "@react-three/fiber";
import { DigitalEarthScene } from "digital-network-earth/react";

<Canvas>
  <DigitalEarthScene
    config={{ preset: "reference-network", background: { enabled: true } }}
  />
</Canvas>`,
};

function currentConfig(): DigitalEarthConfig {
  return {
    preset: val("preset") as DigitalEarthConfig["preset"],
    quality: val("quality") as DigitalEarthConfig["quality"],
    palette: {
      cyan: val("colorCyan"),
      blue: val("colorBlue"),
      violet: val("colorViolet"),
      magenta: val("colorMagenta"),
    },
    particleDensity: num("particleDensity"),
    connectionThickness: num("connectionThickness"),
    atmosphere: { enabled: checked("atmosphere"), intensity: num("atmIntensity") },
    rotation: {
      enabled: checked("rotation"),
      speed: num("rotationSpeed"),
      direction: num("direction") as 1 | -1,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    },
    interaction: { enabled: checked("interaction"), dragSensitivity: num("dragSensitivity") },
    background: {
      enabled: checked("background"),
      mode: checked("transparent") ? "transparent" : "builtin",
      starDensity: num("starDensity"),
      movementSpeed: num("movementSpeed"),
      galaxyGlow: checked("galaxy"),
    },
  };
}

let handle: StandaloneEarthHandle | null = null;
let paused = false;

function refreshOutputs(): void {
  out("particleOut", num("particleDensity").toFixed(2));
  out("connectionOut", num("connectionThickness").toFixed(4));
  out("starOut", num("starDensity").toFixed(2));
  out("speedOut", num("movementSpeed").toFixed(2));
}

function apply(): void {
  if (!handle) return;
  try {
    handle.updateConfig(currentConfig());
    status.textContent = "Configuration applied";
    errorBox.style.display = "none";
  } catch (error) {
    errorBox.style.display = "block";
    errorBox.textContent = error instanceof Error ? error.message : String(error);
  }
}

function bindRange(id: string): void {
  element<HTMLInputElement>(id).addEventListener("input", () => {
    refreshOutputs();
    apply();
  });
}

function bindChange(id: string): void {
  element<HTMLElement>(id).addEventListener("change", apply);
}

try {
  handle = await mountDigitalEarth(
    container,
    { ...currentConfig(), assetUrl: particlesUrl },
    {
      onError: (error) => {
        errorBox.style.display = "block";
        errorBox.textContent = error.message;
      },
    },
  );
  await handle.ready;
  status.textContent = "WebGL 2 ready — drag to rotate";
} catch (error) {
  errorBox.style.display = "block";
  errorBox.textContent = `Initialization failed: ${error instanceof Error ? error.message : String(error)}`;
}

for (const id of [
  "particleDensity",
  "connectionThickness",
  "atmIntensity",
  "rotationSpeed",
  "dragSensitivity",
  "starDensity",
  "movementSpeed",
])
  bindRange(id);
for (const id of [
  "preset",
  "quality",
  "colorCyan",
  "colorBlue",
  "colorViolet",
  "colorMagenta",
  "atmosphere",
  "rotation",
  "direction",
  "interaction",
  "background",
  "galaxy",
  "transparent",
])
  bindChange(id);

element<HTMLButtonElement>("pause").addEventListener("click", (event) => {
  if (!handle) return;
  paused = !paused;
  if (paused) handle.pause();
  else handle.resume();
  (event.currentTarget as HTMLButtonElement).textContent = paused ? "Resume" : "Pause";
});
element<HTMLButtonElement>("resetOrientation").addEventListener("click", () => {
  handle?.reset();
  status.textContent = "Orientation reset";
});
element<HTMLButtonElement>("resetCamera").addEventListener("click", () => {
  handle?.reset();
  status.textContent = "Camera reset";
});
element<HTMLButtonElement>("restore").addEventListener("click", () => {
  const defaults: Record<string, string> = {
    preset: "reference-network",
    quality: "balanced",
    colorCyan: "#22d3ee",
    colorBlue: "#3b82f6",
    colorViolet: "#8b5cf6",
    colorMagenta: "#ec4899",
    particleDensity: "1",
    connectionThickness: "0.0022",
    atmIntensity: "0.42",
    rotationSpeed: "0.075",
    direction: "1",
    dragSensitivity: "0.0042",
    starDensity: "0.6",
    movementSpeed: "0.1",
  };
  for (const [id, value] of Object.entries(defaults)) element<HTMLInputElement>(id).value = value;
  for (const id of ["atmosphere", "rotation", "interaction", "background", "transparent"])
    element<HTMLInputElement>(id).checked = true;
  for (const id of ["galaxy"]) element<HTMLInputElement>(id).checked = false;
  refreshOutputs();
  apply();
  status.textContent = "Defaults restored";
});
element<HTMLButtonElement>("copy").addEventListener("click", async () => {
  const json = JSON.stringify(currentConfig(), null, 2);
  try {
    await navigator.clipboard.writeText(json);
    status.textContent = "Configuration copied to clipboard";
  } catch {
    codeBox.textContent = json;
    status.textContent = "Clipboard unavailable — configuration shown below";
  }
});

const exampleSelect = element<HTMLSelectElement>("example");
const showExample = (): void => {
  codeBox.textContent = EXAMPLES[exampleSelect.value] ?? "";
};
exampleSelect.addEventListener("change", showExample);
showExample();
refreshOutputs();

window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => {
  // Rebuild so the resolved background and rotation pick up the new preference.
  apply();
  status.textContent = "Reduced-motion preference applied";
});

(
  window as unknown as {
    __dnePremium: {
      getConfig: () => DigitalEarthConfig;
      handle: () => StandaloneEarthHandle | null;
    };
  }
).__dnePremium = {
  getConfig: currentConfig,
  handle: () => handle,
};
