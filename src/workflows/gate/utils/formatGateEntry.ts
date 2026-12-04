import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";

export function formatGateEntry({ step, output }: GateEntry): string {
  return `${step}\n${output.trimEnd()}\n`;
}
