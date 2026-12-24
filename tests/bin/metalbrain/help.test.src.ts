import { expect, test, vi } from "vitest";

import { CommandUsageError, program, runProgram } from "@auaust/extendo";
import { scenarioOutput } from "@auaust/extendo/scenarios";

import { bindMetalbrain } from "#tests/helpers/bindMetalbrain.ts";

const metalbrain = bindMetalbrain();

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

test("states each log's own fields under the add they share", async () => {
  const stdout = vi.spyOn(process.stdout, "write").mockReturnValue(true);

  await runProgram(program({ root: metalbrain }), {
    output: scenarioOutput({ detectors: [() => "agent"] }),
    argv: ["node", "metalbrain", "help"],
  });

  const help = stdout.mock.calls.join("");

  expect(help).toMatch(
    /^\{friction,discarded,pending,missing,instruction-lapse\} add \[options\] {2}Add an entry and print its ID\.\n {2}--keywords .*\n {2}friction add:\n {4}--subject <text>/mu,
  );

  expect(help).toMatch(
    /^ {2}missing add:\n(?: {4}.*\n)*? {4}--instead <text>/mu,
  );

  expect(help).not.toMatch(/^hook/mu);
});
