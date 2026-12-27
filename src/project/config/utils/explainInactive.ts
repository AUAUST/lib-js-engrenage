import { assemble, join } from "@auaust/toolkit/array";

import type { Extension } from "#project/config/types";

export function explainInactive({ when }: Extension): string | undefined {
  if (when === undefined) {
    return;
  }

  if ("config" in when) {
    return `set ${when.config} to true`;
  }

  if ("language" in when) {
    return `add an environment selecting ${when.language}`;
  }

  const steps = assemble(
    when.preset !== undefined && [`select preset ${when.preset}`],
    "installed" in when && [`install ${when.installed}`],
  );

  return join(steps, " and ");
}
