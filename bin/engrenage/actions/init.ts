import { flat } from "@auaust/toolkit/array";

import {
  listBlockingDiagnostics,
  renderStructureDiagnostic,
} from "#batiment/structure/index.ts";
import { packageJsonFile } from "#constants";
import { runProcess } from "#foundation/processes/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { loadConfig, type LoadedConfig } from "#project/config/index.ts";
import {
  formatChanges,
  reportSyncResults,
  runSync,
  settleChanges,
} from "#project/sync/index.ts";
import { createPnpmInvocation } from "#tools/pnpm/index.ts";
import { loadValidatedConfig } from "#workflows/config/index.ts";
import {
  createPrompter,
  listInitSteps,
  runSteps,
} from "#workflows/init/index.ts";
import type { Invocation, Prompter } from "#project/steps/index.ts";
import type { Directory } from "#types/Directory.ts";

function describe({ command, args }: Invocation): string {
  return [command, ...args].join(" ");
}

async function invokeCommand(root: Directory, invocation: Invocation) {
  try {
    await runProcess(invocation.command, invocation.args, {
      cwd: root,
      stdio: "inherit",
    });
  } catch (error) {
    throw new Error("Fix the error above, then run engrenage init again", {
      cause: error,
    });
  }
}

async function readPackage(
  prompter: Prompter,
): Promise<LoadedConfig | undefined> {
  const config = await loadValidatedConfig(process.cwd(), {
    searchParents: false,
    reporter: getRunContext().reporter,
  });

  if ((await config.resolve("packageJsonPath")) !== undefined) {
    return config;
  }

  const starts = await prompter.confirm(
    `No ${packageJsonFile} in ${config.context.root}. Start a new package here?`,
  );

  if (!starts) {
    return;
  }

  await invokeCommand(
    config.context.root,
    createPnpmInvocation(["init", "--bare"]),
  );

  loadConfig.refresh(config.context.root);

  return loadValidatedConfig(config.context.root, {
    searchParents: false,
    reporter: getRunContext().reporter,
  });
}

export default async function ({ yes }: { yes: boolean }): Promise<void> {
  const prompter = createPrompter({
    yes,
  });

  const config = await readPackage(prompter);

  if (config === undefined) {
    return;
  }

  const invocations = await runSteps({
    config,
    prompter,
    steps: listInitSteps(),
  });

  if (invocations === undefined) {
    return;
  }

  const filesystems = await formatChanges(config);

  reportSyncResults(
    flat(
      await Promise.all(filesystems.map((filesystem) => filesystem.flush())),
    ),
    config.context.reporter,
  );

  for (const invocation of invocations) {
    if (yes && invocation.interactive) {
      getRunContext().reporter.log(
        `Run ${describe(invocation)} to finish the setup.`,
      );
    } else {
      await invokeCommand(config.context.root, invocation);
    }
  }

  loadConfig.refresh(config.context.root);

  const installed = await loadValidatedConfig(config.context.root, {
    searchParents: false,
    reporter: getRunContext().reporter,
  });

  const blocking = listBlockingDiagnostics(
    await installed.resolve("structure"),
  );

  if (blocking.length > 0) {
    for (const diagnostic of blocking) {
      getRunContext().reporter.error(renderStructureDiagnostic(diagnostic));
    }

    process.exitCode = 1;

    return;
  }

  const failures = await runSync(installed);

  await settleChanges(installed, {
    check: false,
    failures,
  });
}
