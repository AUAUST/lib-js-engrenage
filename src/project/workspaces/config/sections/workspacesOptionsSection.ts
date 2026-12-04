import { entries, keys } from "@auaust/toolkit/object";

import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import {
  checkScopeInputs,
  listInputScopes,
  type ConfigResolver,
} from "#project/config/index.ts";
import { workspaceSchema } from "#project/workspaces/config/schemas/workspaceSchema.ts";
import { workspacesSchema } from "#project/workspaces/config/schemas/workspacesSchema.ts";

export const workspacesOptionsSection = declareSection({
  declaration: workspacesSchema,
  resolve(input, config: ConfigResolver): OutputOf<typeof workspacesSchema> {
    const scopes = listInputScopes(config.context.registry);

    const fields = keys(workspaceSchema.entries);

    for (const [glob, entry] of entries(input?.globs ?? {})) {
      checkScopeInputs(scopes, entry, `workspaces.globs "${glob}"`, fields);
    }

    return workspacesSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "workspaces",
    );
  },
});
