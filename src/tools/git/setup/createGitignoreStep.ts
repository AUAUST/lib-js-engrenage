import { flat, pluck } from "@auaust/toolkit/array";

import { gitignoreFile } from "#constants";
import { listBlockMarkers } from "#foundation/blocks/index.ts";
import { relativeWithin } from "#foundation/filesystem/index.ts";
import {
  defaultIgnores,
  hashBlocks,
  ignoreBlocks,
} from "#tools/git/constants.ts";
import type { Step } from "#project/steps/index.ts";
import type { ResolvedGit } from "#tools/git/types/ResolvedGit.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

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
        !listBlockMarkers(content, hashBlocks).some(({ directive }) => {
          return directive === "ignore";
        })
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
