import { execFileSync } from "node:child_process";
import { mkdirSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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

  function git(...args: string[]): string {
    return execFileSync("git", args, {
      cwd: project.root,
      encoding: "utf-8",
      stdio: "pipe",
    });
  }

  function commit(message: string): void {
    git("add", "-A");

    if (git("ls-files", "--stage").includes("160000 ")) {
      throw new Error("The test repository staged an embedded repository.");
    }

    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "commit",
      "--quiet",
      "-m",
      message,
    );
  }

  await prepare?.(project.root);

  git("init", "--quiet");

  commit("initial");

  return {
    project,
    git,
    commit,
  };
}
