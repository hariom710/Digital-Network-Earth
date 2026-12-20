import { lazy, Suspense, type JSX } from "react";
import type { DigitalEarthSceneProps } from "./DigitalEarthSceneImpl.tsx";

/**
 * R3F scene-only adapter. The implementation is loaded lazily so the React entry
 * does not require @react-three/fiber at module evaluation time. Consumers who
 * only use <DigitalEarth /> never load the R3F code or need that peer present.
 */
const DigitalEarthSceneImpl = lazy(async () => {
  const module = await import("./DigitalEarthSceneImpl.tsx");
  return { default: module.DigitalEarthSceneImpl };
});

export function DigitalEarthScene(props: DigitalEarthSceneProps): JSX.Element {
  return (
    <Suspense fallback={null}>
      <DigitalEarthSceneImpl {...props} />
    </Suspense>
  );
}

export type { DigitalEarthSceneProps } from "./DigitalEarthSceneImpl.tsx";
export default DigitalEarthScene;
