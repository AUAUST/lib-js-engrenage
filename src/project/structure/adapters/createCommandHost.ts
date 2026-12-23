import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import type { CommandHost } from "#batiment/context";
import type { LoadedConfig } from "#project/config";

/**
 * Answers what batiment's commands read of the project from its config.
 */
export function createCommandHost(config: LoadedConfig): CommandHost {
  function report() {
    return reportStructure(config);
  }

  async function aliases() {
    const scopes = await config.resolve("aliases.scopes");

    return flatMap(values(scopes), ({ global, src }) => {
      return [...global, ...src];
    });
  }

  return {
    report,
    aliases,
  };
}
