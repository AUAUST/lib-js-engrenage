import { expect, test, vi } from "vitest";

import { CommandUsageError, program } from "#nexus/cli";
import { runProgram } from "#nexus/defaults";
import { scenarioOutput } from "#nexus/scenarios";

import metalbrain from "#bin/metalbrain";

test("help of an unknown command in a group names it and the group", async () => {
  vi.spyOn(process.stderr, "write").mockImplementation(() => true);

  const onError = vi.fn();

  await runProgram(program({ root: metalbrain }), {
    output: scenarioOutput(),
    argv: ["node", "metalbrain", "help", "backlog", "nope"],
    onError,
  });

  expect(onError).toHaveBeenCalledWith(
    new CommandUsageError("unknown command 'nope' in 'metalbrain backlog'"),
    expect.anything(),
  );
});
