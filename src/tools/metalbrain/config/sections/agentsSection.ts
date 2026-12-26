import { difference, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { agentsSchema } from "#tools/metalbrain/config/schemas/agentsSchema.ts";
import { recognisedAgents } from "#tools/metalbrain/constants";
import { selectPreferredAgents } from "#tools/metalbrain/utils/selectPreferredAgents.ts";
import type { ConfigResolver } from "#project/config";
import type { ProjectAgents } from "#tools/metalbrain/types";

async function resolvePreferred(
  preferred: readonly string[],
  config: ConfigResolver,
) {
  const names = map(recognisedAgents, ({ name }) => name);

  if (!isNonEmptyArray(difference(preferred, names))) {
    return selectPreferredAgents(preferred, names);
  }

  const {
    loadAgentNames,
  } = await import("#tools/metalbrain/operations/loadAgentNames.ts");

  return selectPreferredAgents(preferred, await loadAgentNames(config));
}

export const agentsSection = declareSection({
  declaration: agentsSchema,
  async resolve(input, config: ConfigResolver): Promise<ProjectAgents> {
    const agents = agentsSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "agents",
    );

    return freeze({
      ...agents,
      preferred: (
        agents.preferred && (await resolvePreferred(agents.preferred, config))
      ),
    });
  },
});
