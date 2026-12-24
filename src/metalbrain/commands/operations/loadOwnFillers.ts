import { loadPlanningHost } from "#metalbrain/commands/operations/loadPlanningHost.ts";
import { fillPlanningSheet } from "#metalbrain/planning";
import { planningSheetRule } from "#metalbrain/planning/constants";
import type { BlockFillers } from "#foundation/blocks";
import type { ProjectSource } from "#metalbrain/commands/ports";

async function fillCompass(source: ProjectSource): Promise<string> {
  const { compass } = await source.loadAgents();

  return (
    compass ??
    `The project states no Compass yet. In the main session, before acting on the first request, draft with the user a paragraph stating what the project does, set it as ${source.describeOption("compass")}, then run \`pnpm ${source.syncCommand}\`.`
  );
}

/**
 * Metalbrain's directives filled from `source`'s options: `@compass`, with
 * a request to write one when there is none, and the planning sheet's while
 * `github.planning` is on.
 */
export async function loadOwnFillers(
  source: ProjectSource,
): Promise<BlockFillers> {
  const { planning } = await source.loadGithub();

  return {
    compass: () => fillCompass(source),
    ...(planning
      ? {
          async [planningSheetRule]() {
            return fillPlanningSheet(await loadPlanningHost(source));
          },
        }
      : {}),
  };
}
