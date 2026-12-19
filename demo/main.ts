import { geoToCartesian, LIBRARY_VERSION, normalizeLongitude } from "../src/index.ts";

const version = document.querySelector<HTMLElement>("#version");
const geoStatus = document.querySelector<HTMLElement>("#geo-status");

if (version) version.textContent = LIBRARY_VERSION;
if (geoStatus) {
  const point = geoToCartesian(0, normalizeLongitude(181));
  geoStatus.textContent = `ok (${point.x.toFixed(3)}, ${point.y.toFixed(3)}, ${point.z.toFixed(3)})`;
}
