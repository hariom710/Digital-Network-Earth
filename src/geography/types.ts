export interface CartesianVector {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface GeoCoordinate {
  readonly latitude: number;
  readonly longitude: number;
}

/** Geographic longitude in degrees, normalized to [-180, 180). */
export type Longitude = number;
/** Geographic latitude in degrees, in [-90, 90]. */
export type Latitude = number;

/** A closed ring of [longitude, latitude] pairs. */
export type Ring = readonly (readonly [Longitude, Latitude])[];

export interface GeographicPolygon {
  readonly exterior: Ring;
  readonly holes: readonly Ring[];
}

export interface Bounds {
  readonly minLongitude: number;
  readonly maxLongitude: number;
  readonly minLatitude: number;
  readonly maxLatitude: number;
}

export interface LandAssetManifest {
  readonly formatVersion: number;
  readonly sourceDataset: string;
  readonly sourceVersion: string;
  readonly sourceUrl: string;
  readonly sourceChecksum: string;
  readonly algorithm: string;
  readonly seed: number;
  readonly candidateCount: number;
  readonly particleCount: number;
  readonly radius: number;
  readonly coordinateConvention: string;
  readonly byteLength: number;
  readonly assetChecksum: string;
  readonly license: string;
  readonly generatedBy: string;
}
