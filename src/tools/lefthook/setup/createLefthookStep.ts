import { Document } from "yaml";

import { isNonEmptyArray, isString } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";
import { includes, split } from "@auaust/toolkit/string";

import { lefthook } from "#constants";
import {
  gateHooks,
  installCommand,
  lefthookFile,
} from "#tools/lefthook/constants";
import { listLefthookFiles } from "#tools/lefthook/operations/listLefthookFiles.ts";
import { listGateVariables } from "#tools/lefthook/utils/listGateVariables.ts";
import { renderGateCommand } from "#tools/lefthook/utils/renderGateCommand.ts";
import { loadAgentRuntimes } from "#tools/metalbrain";
import { createPnpmInvocation } from "#tools/pnpm";
import type { Step, StepContext } from "#project/steps";

const prepareLocation: [string, string] = ["scripts", "prepare"];

async function renderHooks(context: StepContext) {
  const variables = listGateVariables(
    await context.resolve("agents"),
    await loadAgentRuntimes(context),
  );

  return record(
    map(entries(gateHooks), ([hook, run]) => {
      return [hook, { commands: renderGateCommand(variables, run) }] as const;
    }),
  );
}

async function writePrepare({
  readPackageJson,
  writePackageJson,
}: StepContext) {
  const prepare = await readPackageJson(prepareLocation);

  if (prepare === undefined) {
    await writePackageJson(prepareLocation, installCommand);
  } else if (isString(prepare) && !includes(prepare, installCommand)) {
    await writePackageJson(prepareLocation, `${prepare} && ${installCommand}`);
  }
}

export function createLefthookStep(): Step {
  return {
    name: lefthookFile,
    message: `Run the commit gate with lefthook (${lefthookFile})?`,
    async isMissing(context) {
      return !isNonEmptyArray(await listLefthookFiles(context.filesystem));
    },
    async plan(context) {
      const hooks = await renderHooks(context);

      await context.addDevDependency(lefthook);

      await writePrepare(context);

      await context.filesystem.write(
        lefthookFile,
        new Document(hooks, null, {
          aliasDuplicateObjects: false,
        }).toString(),
      );

      context.invoke(
        createPnpmInvocation(["exec", ...split(installCommand, " ")]),
      );
    },
  };
}
