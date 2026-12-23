import { expect, test } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";

import { runGateProcess } from "#project/gate";

test.each([
  ["exiting with a failure", { exitCode: 2 }],
  ["killed by a signal", { signal: "SIGKILL" }],
] as const)("fails with the output of a tool %s", async (_end, answer) => {
  await expect(
    fakeExecutables(
      () => {
        return {
          ...answer,
          stdout: "checked\n",
          stderr: "stopped\n",
        };
      },
      () => runGateProcess("/project", "tool", ["check"]),
    ),
  ).resolves.toEqual({ ok: false, output: "checked\nstopped\n" });
});
