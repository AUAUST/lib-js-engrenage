import { keys } from "@auaust/toolkit/object";

import { runProgram } from "#nexus/defaults";
import {
  createReporter,
  filterReports,
  renderDenseEntry,
  type Printer,
} from "#nexus/reports";
import { nexusScenarios, type Output } from "#nexus/scenarios";
import { processCaptures } from "#nexus/testing/services/processCaptures.ts";
import type { ProgramDeclaration } from "#nexus/cli";
import type {
  CapturedReport,
  CapturedRun,
  CaptureSettings,
  ProcessCapture,
} from "#nexus/testing/types";

/**
 * Runs `program` on `args`, the arguments after its name, as `runProgram` does,
 * handing back its reports and outcome in place of printing them and setting the
 * process's exit code; never rejects for a failure of the run.
 */
export async function captureProgram(
  program: ProgramDeclaration,
  args: readonly string[] = [],
  { verbosity: unset = "default", onError, ...settings }: CaptureSettings = {},
): Promise<CapturedRun> {
  const reports: CapturedReport[] = [];
  const written: string[] = [];

  let failure: unknown;

  const capture: ProcessCapture = {
    exitCode: undefined,
    write(text) {
      written.push(text);
    },
  };

  const printer: Printer = {
    print(entry, kind) {
      const text = renderDenseEntry(entry).join("\n");

      reports.push({
        kind,
        entry,
        text,
      });

      if (text !== "") {
        capture.write(`${text}\n`);
      }
    },
  };

  const output: Output = {
    scenarios: keys(nexusScenarios),
    open({ verbosity }) {
      const reporter = createReporter(
        filterReports(printer, () => {
          const set = verbosity();

          return set === "default" ? unset : set;
        }),
      );

      return Promise.resolve({
        reporter,
        print: printer.print,
        fork: () => Promise.resolve(reporter),
        finish() {},
      });
    },
  };

  await processCaptures.run(capture, () => {
    return runProgram(program, {
      ...settings,
      output,
      argv: ["node", program.root.name, ...args],
      onError(error, failed) {
        failure ??= error;

        return onError === undefined ? failed.report() : onError(error, failed);
      },
    });
  });

  return {
    reports,
    output: written.join(""),
    exitCode: Number(capture.exitCode ?? 0),
    failure,
  };
}
