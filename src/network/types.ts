import type { CartesianVector } from "../geography/types.ts";

export type NodeCategory = "geographic" | "decorative";

export interface CustomNodeInput {
  readonly id: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly altitude?: number;
  readonly color?: string;
  readonly size?: number;
  readonly intensity?: number;
  readonly pulseFrequency?: number;
  readonly movement?: { readonly amplitude: number; readonly frequency: number };
}

export interface CustomConnectionInput {
  readonly id: string;
  readonly source: string;
  readonly target: string;
  readonly elevation?: number;
  readonly thickness?: number;
  readonly color?: string;
  readonly intensity?: number;
  readonly direction?: "forward" | "reverse" | "both";
  readonly speed?: number;
  readonly trail?: number;
}

export interface MotionParameters {
  readonly phase: number;
  readonly amplitude: number;
  readonly frequency: number;
}

export interface NetworkNode {
  readonly id: number;
  readonly category: NodeCategory;
  readonly base: CartesianVector;
  readonly altitude: number;
  readonly color: readonly [number, number, number];
  readonly size: number;
  readonly intensity: number;
  readonly pulsePhase: number;
  readonly pulseFrequency: number;
  readonly motion: MotionParameters;
}

export type PathKind = "surface" | "arc" | "polygon";

export interface NetworkConnection {
  readonly id: number;
  readonly source: number;
  readonly target: number;
  readonly kind: PathKind;
  readonly elevation: number;
  readonly thickness: number;
  readonly phase: number;
  readonly color: readonly [number, number, number];
}

export interface NetworkTopology {
  readonly nodes: readonly NetworkNode[];
  readonly connections: readonly NetworkConnection[];
}
