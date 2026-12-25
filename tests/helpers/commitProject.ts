import { runGit } from "#tests/helpers/runGit.ts";
import type { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

/**
 * Makes `project` a Git repository whose first commit holds its files.
 */
export function commitProject(
  project: ReturnType<typeof createTemporaryProject>,
) {
  function git(...args: string[]): string {
    return runGit(project.root, ...args);
  }

  function commit(message: string): void {
    git("add", "-A");

    if (git("ls-files", "--stage").includes("160000 ")) {
      throw new Error("The test repository staged an embedded repository.");
    }

    git("commit", "--quiet", "-m", message);
  }

  git("init", "--quiet");

  commit("initial");

  return {
    project,
    git,
    commit,
  };
}
