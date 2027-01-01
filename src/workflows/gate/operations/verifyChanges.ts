import { map } from "@auaust/toolkit/array";
import { sum } from "@auaust/toolkit/math";

import { runGit, type ChangeMode } from "#tools/git";
import { gateBookkeepingGroups } from "#workflows/gate/constants";
import { checkVerifiedTree } from "#workflows/gate/operations/checkVerifiedTree.ts";
import { listDeliveryChecks } from "#workflows/gate/operations/listDeliveryChecks.ts";
import { listRewritableFiles } from "#workflows/gate/operations/listRewritableFiles.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import { readTreeIdentity } from "#workflows/gate/operations/readTreeIdentity.ts";
import { runPhase } from "#workflows/gate/operations/runPhase.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { selectSteps } from "#workflows/gate/operations/selectSteps.ts";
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
 * Fixes `changes`, restaging in `staged` mode those `listRewritableFiles` lists,
 * the commit keeping the others as staged, then runs each check on those it
 * reads, refusing a tree that changed meanwhile, and stamps the tree a run for
 * agents passed. Records each group's timing into `groups`.
 */
export async function verifyChanges(
  config: LoadedConfig,
  {
    mode,
    audience,
    steps,
    changes,
    pending,
    earlier,
    stampFile,
    stamps,
  }: Verification,
  groups: GateGroupTiming[],
): Promise<GateReport> {
  const { root } = config.context;

  const delivery = await listDeliveryChecks(config, mode, audience);

  const { fixes, checks, commands, warnings } = await selectSteps(
    config,
    { ...steps, checks: [...steps.checks, ...delivery] },
    changes,
  );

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
      const fixed = await listRewritableFiles(config, changes.files);

      if (fixed.length > 0) {
        await runGit(root, ["add", "--", ...fixed]);
      }
    });
  }

  const verified = await timeTree("identity", () => {
    return readTreeIdentity(config, mode);
  });

  const {
    reports: [checkOutcome, commandOutcome, warningOutcome],
    timings,
  } = await runPhase(
    [
      {
        group: "checks",
        steps: checks,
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
