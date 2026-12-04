import type { Run } from "#nexus/cli/apis/Run.ts";
import type { RunSlot } from "#nexus/cli/types/RunSlot.ts";
import type { Reporter } from "#nexus/reports/index.ts";

/**
 * Creates a program run reporting through `reporter`, its slots empty until read.
 */
export function createRun({
  reporter,
  enableDebug,
}: {
  reporter: Reporter;
  enableDebug(): void;
}): Run {
  const values = new Map<RunSlot<unknown>, unknown>();

  function read<Value>(slot: RunSlot<Value>): Value {
    if (values.has(slot)) {
      return values.get(slot) as Value;
    }

    const value = slot.create(run);

    values.set(slot, value);

    return value;
  }

  const run: Run = {
    reporter,
    enableDebug,
    read,
  };

  return run;
}
