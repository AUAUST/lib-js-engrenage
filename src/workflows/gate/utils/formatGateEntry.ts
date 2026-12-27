import { trimEnd } from "@auaust/toolkit/string";

import type { GateEntry } from "#workflows/gate/types";

export function formatGateEntry({ step, output }: GateEntry): string {
  return `${step}\n${trimEnd(output)}\n`;
}
