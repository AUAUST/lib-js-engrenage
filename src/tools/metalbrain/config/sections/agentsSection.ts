import { map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { selectPreferredAgents } from "#metalbrain/runtimes";
import { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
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

    return freeze({
      ...agents,
      preferred: (
        agents.preferred &&
        selectPreferredAgents(agents.preferred, {
          runtimes: map(runtimes, ({ entry }) => entry.name),
          option: "agents.preferred",
        })
      ),
    });
  },
});
