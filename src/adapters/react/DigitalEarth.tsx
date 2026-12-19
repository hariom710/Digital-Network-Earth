import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import type { DigitalEarthConfig } from "../../config/public.ts";
import { mountDigitalEarth, type StandaloneEarthHandle } from "../../standalone/mount.ts";

export interface DigitalEarthProps {
  readonly config?: DigitalEarthConfig;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly onReady?: (handle: StandaloneEarthHandle) => void;
  readonly onError?: (error: Error) => void;
}

/** Standalone React adapter. Owns one container, renderer and frame loop. */
export function DigitalEarth({
  config,
  className,
  style,
  onReady,
  onError,
}: DigitalEarthProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<StandaloneEarthHandle | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    mountDigitalEarth(container, config, {
      onError: (error) => {
        if (cancelled) return;
        setFailed(error.message);
        onError?.(error);
      },
    })
      .then((handle) => {
        if (cancelled) {
          handle.dispose();
          return;
        }
        handleRef.current = handle;
        onReady?.(handle);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const instance = error instanceof Error ? error : new Error(String(error));
        setFailed(instance.message);
        onError?.(instance);
      });
    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // Mount once; prop updates are handled by the effect below.
  }, []);

  useEffect(() => {
    if (config) handleRef.current?.updateConfig(config);
  }, [config]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    >
      {failed ? <p role="alert">Earth initialization failed: {failed}</p> : null}
    </div>
  );
}

export default DigitalEarth;
