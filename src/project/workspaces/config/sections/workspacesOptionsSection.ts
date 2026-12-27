import { entries, keys } from "@auaust/toolkit/object";
import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import {
  checkScopeInputs,
  listInputScopes,
  type ConfigResolver,
} from "#project/config";
import { workspaceSchema } from "#project/workspaces/config/schemas/workspaceSchema.ts";
import { workspacesSchema } from "#project/workspaces/config/schemas/workspacesSchema.ts";

export const workspacesOptionsSection = declareSection({
  declaration: workspacesSchema,
  resolve(
    input,
    config: ConfigResolver,
    reading,
  ): OutputOf<typeof workspacesSchema> {
    const scopes = listInputScopes(config.context.registry);

    const fields = keys(workspaceSchema.entries);

    for (const [glob, entry] of entries(input?.globs ?? {})) {
      checkScopeInputs(scopes, entry, `workspaces.globs "${glob}"`, fields);
    }

    return reading.resolve(undefined);
  },
});
