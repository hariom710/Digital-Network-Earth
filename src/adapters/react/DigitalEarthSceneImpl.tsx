import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type JSX } from "react";
import type { DigitalEarthConfig } from "../../config/public.ts";
import {
  createDigitalEarthFromAsset,
  type DigitalEarthInstance,
} from "../../core/digital-earth.ts";

export interface DigitalEarthSceneProps {
  readonly config?: DigitalEarthConfig;
  readonly onReady?: (earth: DigitalEarthInstance) => void;
}

/** R3F scene-only implementation. Reuses the consumer's Canvas, scene, camera and frame loop. */
export function DigitalEarthSceneImpl({
  config,
  onReady,
}: DigitalEarthSceneProps): JSX.Element | null {
  const { scene, gl } = useThree();
  const earthRef = useRef<DigitalEarthInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!config?.landPositions && !config?.assetUrl) {
      throw new Error("DigitalEarthScene requires config.landPositions or config.assetUrl");
    }
    const initialise = async (): Promise<void> => {
      const earth = await createDigitalEarthFromAsset(config);
      if (cancelled) {
        earth.dispose();
        return;
      }
      earthRef.current = earth;
      scene.add(earth.group);
      if (config?.camera?.zoom) earth.attachInteraction(gl.domElement);
      onReady?.(earth);
    };
    initialise().catch((error: unknown) => {
      console.error("DigitalEarthScene initialization failed", error);
    });
    return () => {
      cancelled = true;
      const earth = earthRef.current;
      if (earth) {
        scene.remove(earth.group);
        earth.dispose();
        earthRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (config) earthRef.current?.updateConfig(config);
  }, [config]);

  useFrame((state) => {
    const earth = earthRef.current;
    if (earth) earth.updateFrame(state.clock.elapsedTime, gl.getPixelRatio());
  });

  return null;
}

export default DigitalEarthSceneImpl;
