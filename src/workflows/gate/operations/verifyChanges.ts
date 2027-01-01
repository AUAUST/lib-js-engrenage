import { map } from "@auaust/toolkit/array";
import { sum } from "@auaust/toolkit/math";

import { runGit, type ChangeMode } from "#tools/git";
import { gateBookkeepingGroups } from "#workflows/gate/constants";
import { checkVerifiedTree } from "#workflows/gate/operations/checkVerifiedTree.ts";
import { listDeliveryChecks } from "#workflows/gate/operations/listDeliveryChecks.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import { omitAgentFiles } from "#workflows/gate/operations/omitAgentFiles.ts";
import { readTreeIdentity } from "#workflows/gate/operations/readTreeIdentity.ts";
import { runPhase } from "#workflows/gate/operations/runPhase.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { writeGateStamp } from "#workflows/gate/operations/writeGateStamp.ts";
import { mergeWarnings } from "#workflows/gate/utils/mergeWarnings.ts";
import { omitRepeatedFailures } from "#workflows/gate/utils/omitRepeatedFailures.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateStage } from "#project/gate";
import type { File } from "#types";
import type { GateStep } from "#workflows/gate/apis";
import type {
  GateEntry,
  GateGroupTiming,
  GateReport,
  GateStamp,
  GateStepTiming,
  PendingChanges,
} from "#workflows/gate/types";

interface Verification {
  readonly mode: ChangeMode;
  readonly audience: GateStep["audience"];
  readonly steps: Readonly<
    Record<Exclude<GateStage, "generate">, readonly GateStep[]>
  >;
  readonly changes: GateChanges;
  /**
   * The part of the changes an earlier passing run left to check, `changes`
   * when defined.
   */
  readonly pending: PendingChanges | undefined;
  /**
   * The warnings of the steps already run.
   */
  readonly earlier: readonly GateEntry[];
  readonly stampFile: File;
  readonly stamps: readonly GateStamp[];
}

/**
 * Fixes `changes`, restaging in `staged` mode all but the files `listAgentFiles`
 * lists, whose staged content the commit keeps, then runs every check on them,
 * refusing a tree that changed meanwhile, and stamps the tree a run for agents
 * passed. Records each group's timing into `groups`.
 */
export async function verifyChanges(
  config: LoadedConfig,
  {
    mode,
    audience,
    steps: { fixes, checks, commands, warnings },
    changes,
    pending,
    earlier,
    stampFile,
    stamps,
  }: Verification,
  groups: GateGroupTiming[],
): Promise<GateReport> {
  const { root } = config.context;

  const fixOutcome = await runSteps(fixes, changes, {
    group: "fixes",
    concurrent: false,
  });

  groups.push(fixOutcome.timing);

  const tree: GateStepTiming[] = [];

  async function timeTree<Result>(
    name: string,
    task: () => Promise<Result>,
  ): Promise<Result> {
    const {
      result,
      duration,
    } = await measureGateTask([gateBookkeepingGroups.tree, name], task);

    tree.push({ name, duration });

    return result;
  }

  if (mode === "staged") {
    await timeTree("staging", async () => {
      const fixed = await omitAgentFiles(config, changes.files);

      if (fixed.length > 0) {
        await runGit(root, ["add", "--", ...fixed]);
      }
    });
  }

  const verified = await timeTree("identity", () => {
    return readTreeIdentity(config, mode);
  });

  const delivery = pending === undefined
    ? await listDeliveryChecks(config, mode, audience)
    : [];

  const {
    reports: [checkOutcome, commandOutcome, warningOutcome],
    timings,
  } = await runPhase(
    [
      {
        group: "checks",
        steps: [...checks, ...delivery],
        concurrent: true,
      },
      {
        group: "commands",
        steps: commands,
        concurrent: false,
      },
      {
        group: "warnings",
        steps: warnings,
        concurrent: true,
      },
    ],
    changes,
  );

  groups.push(...timings);

  const changed = await timeTree("verification", async () => {
    const current = await readTreeIdentity(config, mode);

    return checkVerifiedTree(config, mode, verified, current);
  });

  const failures = [
    ...omitRepeatedFailures(fixOutcome.failures, checkOutcome.failures),
    ...checkOutcome.failures,
    ...commandOutcome.failures,
    ...(changed === undefined ? [] : [changed]),
  ];

  const reported = mergeWarnings(pending?.warnings ?? [], [
    ...warningOutcome.failures,
    ...earlier,
    ...fixOutcome.warnings,
    ...checkOutcome.warnings,
    ...commandOutcome.warnings,
    ...warningOutcome.warnings,
  ]);

  if (audience === "agents" && failures.length === 0) {
    await timeTree("stamp", () => {
      return writeGateStamp(stampFile, stamps, {
        mode,
        identity: verified,
        warnings: reported,
      });
    });
  }

  groups.push({
    name: gateBookkeepingGroups.tree,
    duration: sum(...map(tree, ({ duration }) => duration)),
    steps: tree,
  });

  return { failures, warnings: reported };
}
