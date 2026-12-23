import { difference, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
import { filterAgents } from "#tools/metalbrain/utils/filterAgents.ts";
import type { ConfigResolver } from "#project/config";
import type { ProjectAgents } from "#tools/metalbrain/types";

export const agentsSection = declareSection({
  declaration: agentsSchema,
  async resolve(input, config: ConfigResolver): Promise<ProjectAgents> {
    const agents = agentsSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "agents",
    );

    const runtimes = await config.context.registry.contributions(
      "agents.runtimes",
      config,
    );

    const names = map(runtimes, ({ entry }) => entry.name);

    const { preferred } = agents;

    const unknown = difference(preferred ?? [], names);

    if (isNonEmptyArray(unknown)) {
      throw new Error(
        `agents.preferred lists ${unknown.join(", ")}, which no active agent runtime contributes; active runtimes: ${names.length > 0 ? names.join(", ") : "none"}`,
      );
    }

    return freeze({
      ...agents,
      preferred: preferred === undefined
        ? undefined
        : filterAgents(preferred, names),
    });
  },
});
