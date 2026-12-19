import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { expect, test } from "vitest";

import { shareReport } from "#metalbrain/runtimes/hooks";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { runGit } from "#tests/helpers/runGit.ts";

function write(file: string, content: string) {
  mkdirSync(dirname(file), { recursive: true });

  writeFileSync(file, content);
}

function share(file: string, root: string, tool = "Write") {
  return shareReport(
    {
      session: "session",
      transcript: "session.jsonl",
      tool,
      toolUse: "toolu_1",
      input: { file_path: file },
    },
    root,
  );
}

test("copies only a worktree's reports to the session's project", async () => {
  const { root } = createCheckout("acme/app");

  const worktree = join(root, ".claude/worktrees/agent");

  runGit(root, "worktree", "add", "--quiet", "--detach", worktree);

  const report = ".ai/reports/task/analyser.md";

  for (const content of ["## First", "## Second"]) {
    write(join(worktree, report), content);

    await share(join(worktree, report), root);

    expect(readFileSync(join(root, report), "utf-8")).toBe(content);
  }

  write(join(worktree, "src/a.md"), "code");

  await share(join(worktree, "src/a.md"), root);

  expect(() => readFileSync(join(root, "src/a.md"))).toThrow("ENOENT");
});

test("leaves a report of the session's own project or another repository in place", async () => {
  const { root } = createCheckout("acme/app");

  const other = createCheckout("acme/other");

  const own = join(root, ".ai/reports/own.md");

  const foreign = join(other.root, ".ai/reports/foreign.md");

  write(own, "own");

  write(foreign, "foreign");

  await share(own, root);

  await share(foreign, root);

  expect(readFileSync(own, "utf-8")).toBe("own");

  expect(() => {
    return readFileSync(join(root, ".ai/reports/foreign.md"));
  }).toThrow("ENOENT");
});
