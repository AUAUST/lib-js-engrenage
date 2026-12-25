import { runGit } from "#tests/helpers/runGit.ts";

export function commitIn(root: string, message: string) {
  runGit(root, "commit", "--quiet", "--allow-empty", "-m", message);
}
