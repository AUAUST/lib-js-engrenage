import { rebuildCommand, unlinkCommand } from "#tools/pnpm/constants";
import type { BuildSourcesState } from "#project/build";

const shownCommitLength = 9;

function showCommit(commit: string | undefined) {
  return commit === undefined
    ? "no commit"
    : `commit ${commit.slice(0, shownCommitLength)}`;
}

/**
 * The reason the build of the checkout at `directory`, linked to `short`, may
 * not run, with its fixes; `undefined` for a fresh build.
 */
export function describeLinkedBuild(
  { short, directory }: { short: string; directory: string },
  state: BuildSourcesState,
): string | undefined {
  const unlink = `\`${unlinkCommand} ${short}\` to run the installed package`;

  const rebuild = `run \`${rebuildCommand}\` in it, or ${unlink}`;

  switch (state.kind) {
    case "fresh": {
      return;
    }
    case "unrecorded": {
      return `The checkout ${directory} linked to ${short} has no record of the commit its build ran at, so its build may be stale: ${rebuild}`;
    }
    case "uncommitted": {
      return `The build of the checkout ${directory} linked to ${short} ran on uncommitted changes to its sources at ${showCommit(state.commit)}: commit them and ${rebuild}`;
    }
    case "outdated": {
      return `The build of the checkout ${directory} linked to ${short}, from ${showCommit(state.commit)}, is older than its sources committed up to HEAD at ${showCommit(state.head)}: ${rebuild}`;
    }
  }
}
