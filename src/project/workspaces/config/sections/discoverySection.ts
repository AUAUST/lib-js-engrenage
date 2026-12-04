import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import type { StructureDiagnostic } from "#batiment/report";
import type { DiscoveredWorkspace } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types/Globs.ts";

export const discoverySection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<{
    readonly workspaces: readonly DiscoveredWorkspace[];
    readonly diagnostics: readonly StructureDiagnostic[];
    readonly ignored: Globs;
  }> {
    const context = await config.resolve("structure.context");

    const { workspaces, diagnostics, ignored } = await context.discover();

    return freeze({
      workspaces,
      diagnostics,
      ignored,
    });
  },
});
