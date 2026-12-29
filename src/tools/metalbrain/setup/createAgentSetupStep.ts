import { filter, find, map } from "@auaust/toolkit/array";

import { openHostedProject } from "#tools/metalbrain/adapters/openHostedProject.ts";
import {
  declaresMetalbrain,
  loadProjectFunctions,
} from "#tools/metalbrain/package";
import type { Step, StepContext } from "#project/steps";

async function openStepProject(step: StepContext) {
  const { openProject } = await loadProjectFunctions(step, ["openProject"]);

  return openHostedProject(step.context, {
    openProject,
    preferred: step.getAgents(),
  });
}

/**
 * Init step installing what metalbrain's setup of the project lacks, asking of
 * each part, and what to install of it, as metalbrain words and orders them.
 */
export function createAgentSetupStep(): Step {
  return {
    name: "agent setup",
    async isMissing(context) {
      const { root } = context.context;

      if (
        (context.getAgents()?.length ?? 0) === 0 ||
        !(await declaresMetalbrain(root))
      ) {
        return false;
      }

      const {
        listMissingSetup,
      } = await loadProjectFunctions(context, ["listMissingSetup"]);

      const missing = await listMissingSetup(await openStepProject(context));

      return missing.length > 0;
    },
    async plan(context) {
      const { installSetup, listMissingSetup } = await loadProjectFunctions(
        context,
        ["installSetup", "listMissingSetup"],
      );

      const project = await openStepProject(context);

      const asked = new Set<string>();

      async function findNext() {
        const missing = await listMissingSetup(project);

        return find(missing, ({ part }) => !asked.has(part));
      }

      for (
        let next = await findNext();
        next !== undefined;
        next = await findNext()
      ) {
        const { part, title, isDefault, choices } = next;

        asked.add(part);

        if (!(await context.confirm(`${title}?`, isDefault))) {
          continue;
        }

        const chosen = (
          choices &&
          (await context.multiselect(
            title,
            map(choices, ({ name }) => name),
            map(
              filter(choices, (choice) => choice.isDefault),
              ({ name }) => name,
            ),
          ))
        );

        await installSetup(project, { part, choices: chosen });
      }
    },
  };
}
