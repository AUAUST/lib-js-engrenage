import { mkdirSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { commitProject } from "#tests/helpers/commitProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";

const repositoryModules = fileURLToPath(
  new URL("../../node_modules", import.meta.url),
);

export async function createGitRepository(
  files: Record<string, string>,
  modules: readonly string[],
  prepare?: (root: string) => Promise<void>,
) {
  const project = createTemporaryProject(files);

  mkdirSync(project.resolve("node_modules"));

  for (const name of modules) {
    mkdirSync(dirname(project.resolve(`node_modules/${name}`)), {
      recursive: true,
    });

    symlinkSync(
      join(repositoryModules, name),
      project.resolve(`node_modules/${name}`),
    );
  }

  linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

  await prepare?.(project.root);

  return commitProject(project);
}
