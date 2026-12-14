import { execFileSync } from "node:child_process";

import { createBuildSources } from "#project/build/factories/createBuildSources.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { gitSourceHistory } from "#tools/git/adapters/gitSourceHistory.ts";

/**
 * A temporary Git checkout holding `files` in one commit, whose build consumed
 * `inputs`; `build` records it again, `commit` commits every change.
 */
export async function createBuiltCheckout(
  files: Record<string, string>,
  inputs: readonly string[],
) {
  const checkout = createTemporaryProject(files);

  function git(...args: string[]) {
    execFileSync(
      "git",
      ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args],
      { cwd: checkout.root, stdio: "ignore" },
    );
  }

  function commit() {
    git("add", "-A");

    git("commit", "--quiet", "--allow-empty", "-m", "test: change");
  }

  async function build() {
    const record = createBuildSources({
      root: checkout.root,
      inputs,
      history: gitSourceHistory,
    });

    await record.write();
  }

  git("init", "--quiet");

  commit();

  await build();

  return {
    checkout,
    commit,
    build,
  };
}
