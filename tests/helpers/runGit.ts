import { execFileSync } from "node:child_process";

/**
 * Runs `git` in `root` under the test identity, returning its output.
 */
export function runGit(root: string, ...args: string[]): string {
  return execFileSync(
    "git",
    ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args],
    {
      cwd: root,
      encoding: "utf-8",
      stdio: "pipe",
    },
  );
}
