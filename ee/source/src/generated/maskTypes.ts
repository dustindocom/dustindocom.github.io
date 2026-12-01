// Tap mask for one hidden object, in scene pixels (1320 x 2868).
// runs[i] holds [start, end, start, end, ...] x ranges for scene row bbox[1] + i.
export type ObjectMask = {
  readonly id: number
  readonly bbox: readonly [number, number, number, number]
  readonly runs: readonly (readonly number[])[]
}
