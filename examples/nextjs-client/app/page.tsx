"use client";

import dynamic from "next/dynamic";

const Earth = dynamic(() => import("./earth-client").then((module) => module.EarthClient), {
  ssr: false,
});

export default function Page() {
  return <Earth />;
}
