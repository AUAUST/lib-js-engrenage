import { availableParallelism, totalmem } from "node:os";

import { floor, max, min, round } from "@auaust/toolkit/math";

/**
 * How many processes, each allowed `memory` bytes, may run at once in about half
 * of the machine's cores and memory, or of the container's, leaving the rest to
 * the work beside them; at least one.
 */
export function countProcessSlots(memory: number): number {
  const constrained = process.constrainedMemory();

  const total = constrained > 0 ? min(constrained, totalmem()) : totalmem();

  return max(
    1,
    min(floor(availableParallelism() / 2), round(total / 2 / memory)),
  );
}
