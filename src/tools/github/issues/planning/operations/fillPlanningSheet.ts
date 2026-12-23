import {
  locateGithubSnapshot,
  readGithubSnapshot,
} from "#tools/github/issues/api";
import {
  checkContractNames,
  renderPlanningSheet,
} from "#tools/github/issues/contract";
import type { PlanningHost } from "#tools/github/issues/host";

export async function fillPlanningSheet(host: PlanningHost): Promise<string> {
  const { contract: contractNames, repositories } = host.options;

  const snapshot = await readGithubSnapshot(host);

  const file = locateGithubSnapshot(host.workspace);

  if (snapshot === undefined) {
    host.reporter.warn(
      `No GitHub snapshot at ${file}: the planning sheet describes meanings without their GitHub names`,
      { fix: "run `metalbrain github fetch`" },
    );
  } else {
    const problems = checkContractNames(contractNames, snapshot);

    if (problems.length > 0) {
      throw new Error(
        `The issue contract maps names missing from ${file} (fix \`github.contract\` or run \`metalbrain github fetch\`):\n${problems
          .map((problem) => `- ${problem}`)
          .join("\n")}`,
      );
    }
  }

  return renderPlanningSheet({
    contractNames,
    snapshot,
    repositories: await repositories(),
    file,
  });
}
