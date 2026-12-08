import { flat, pluck } from "@auaust/toolkit/array";

import { gitignoreFile } from "#constants";
import { listBlockMarkers } from "#foundation/blocks";
import { relativeWithin } from "#foundation/filesystem";
import { toBlockSyntax } from "#project/sync";
import {
  defaultIgnores,
  ignoreBlocks,
  ignoreComments,
} from "#tools/git/constants";
import type { Step } from "#project/steps";
import type { ResolvedGit } from "#tools/git/types";
import type { Directory, File } from "#types";

async function resolveFile(
  root: Directory,
  { gitignore: located }: ResolvedGit,
): Promise<File> {
  const gitignore = await located;

  return gitignore === undefined
    ? gitignoreFile
    : relativeWithin(root, gitignore);
}

function isEntry(line: string): boolean {
  const trimmed = line.trim();

  return trimmed !== "" && !trimmed.startsWith("#");
}

function removeCovered(content: string, covered: ReadonlySet<string>): string {
  const groups: string[] = [];

  for (const group of content.split(/\n\s*\n/)) {
    const lines = group.split("\n").filter((line) => !covered.has(line.trim()));

    if (lines.some(isEntry)) {
      groups.push(lines.join("\n").trim());
    }
  }

  return groups.join("\n\n");
}

export function createGitignoreStep(): Step {
  return {
    name: gitignoreFile,
    message: `Add the engrenage ignore blocks to ${gitignoreFile}?`,
    async isMissing({ resolve, context, filesystem }) {
      const content = await filesystem.read(
        await resolveFile(context.root, await resolve("git")),
      );

      return (
        content === undefined ||
        !listBlockMarkers(content, toBlockSyntax(ignoreComments)).some(
          ({ directive }) => {
            return directive === "ignore";
          },
        )
      );
    },
    async plan({ resolve, context, filesystem }) {
      const file = await resolveFile(context.root, await resolve("git"));

      const covered = new Set(flat(pluck(defaultIgnores, "globs")));

      const remaining = removeCovered(
        (await filesystem.read(file)) ?? "",
        covered,
      );

      await filesystem.write(
        file,
        remaining === "" ? ignoreBlocks : `${ignoreBlocks}\n${remaining}\n`,
      );
    },
  };
}
