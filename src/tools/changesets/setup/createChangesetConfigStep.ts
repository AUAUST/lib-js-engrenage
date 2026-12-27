import { trim } from "@auaust/toolkit/string";

import { changesetsCli } from "#constants";
import { accessByVisibility } from "#project/package/constants";
import { configFile } from "#tools/changesets/constants";
import {
  findMainBranch,
  locateRepositoryRoot,
  readHead,
  runGit,
} from "#tools/git";
import type { Step } from "#project/steps";
import type { Directory } from "#types";

const defaultBranch = "main";

async function readBaseBranch(root: Directory): Promise<string> {
  if ((await locateRepositoryRoot(root)) === undefined) {
    return defaultBranch;
  }

  if ((await readHead(root)) === undefined) {
    const branch = await runGit(root, ["symbolic-ref", "--short", "HEAD"]);

    return trim(branch);
  }

  return (await findMainBranch(root)) ?? defaultBranch;
}

export function createChangesetConfigStep(): Step {
  return {
    name: configFile,
    message: "Version and publish with changesets?",
    async isMissing({ filesystem }) {
      return !(await filesystem.exists(configFile));
    },
    async plan({ addDevDependency, context, filesystem }) {
      await addDevDependency(changesetsCli);

      const settings = {
        baseBranch: await readBaseBranch(context.root),
        access: accessByVisibility.private,
        commit: false,
      };

      await filesystem.write(
        configFile,
        `${JSON.stringify(settings, undefined, 2)}\n`,
      );
    },
  };
}
