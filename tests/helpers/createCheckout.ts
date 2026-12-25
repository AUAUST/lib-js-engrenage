import { commitIn } from "#tests/helpers/commitIn.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGit } from "#tests/helpers/runGit.ts";

/**
 * A temporary Git checkout of the GitHub repository `origin`, holding `files`
 * and one empty commit on `main`.
 */
export function createCheckout(
  origin: string,
  files: Record<string, string> = {},
) {
  const checkout = createTemporaryProject(files);

  runGit(checkout.root, "init", "--quiet", "--initial-branch=main");

  runGit(
    checkout.root,
    "remote",
    "add",
    "origin",
    `git@github.com:${origin}.git`,
  );

  commitIn(checkout.root, "chore: start");

  return checkout;
}
