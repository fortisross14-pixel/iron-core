declare module 'zzfx' {
  export const ZZFX: { sampleRate: number; volume: number; buildSamples: (...p: number[]) => number[] };
  export function zzfx(...p: number[]): unknown;
}
