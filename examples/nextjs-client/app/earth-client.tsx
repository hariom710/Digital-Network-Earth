"use client";

import { DigitalEarth } from "digital-network-earth/react";

export function EarthClient() {
  return (
    <DigitalEarth
      config={{
        assetUrl: "/earth/land-particles.bin",
        preset: "reference-network",
        quality: "high",
        rotation: { enabled: true, speed: 0.075 },
      }}
      style={{ width: "100%", height: "100vh" }}
    />
  );
}
