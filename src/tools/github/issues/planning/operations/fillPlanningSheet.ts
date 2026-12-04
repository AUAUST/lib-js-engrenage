import { githubSnapshotFile } from "#tools/github/issues/api/constants.ts";
import { readGithubSnapshot } from "#tools/github/issues/api/index.ts";
import {
  checkContractNames,
  renderPlanningSheet,
} from "#tools/github/issues/contract/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

export async function fillPlanningSheet(config: LoadedConfig): Promise<string> {
  const [
    { contract: contractNames, repositories },
    snapshot,
  ] = await Promise.all([config.resolve("github"), readGithubSnapshot(config)]);

  const file = githubSnapshotFile;

  if (snapshot === undefined) {
    config.context.reporter.warn(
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
