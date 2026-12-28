import { expect, test, vi } from "vitest";

import { indexOf, join } from "@auaust/toolkit/array";
import { sleep } from "@auaust/toolkit/async";
import { max } from "@auaust/toolkit/math";

import { countProcessSlots } from "#foundation/processes";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runGateBinary } from "#project/gate";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runEslintInParts } from "#tools/eslint/operations/runEslintInParts.ts";

vi.mock(import("#foundation/processes"), { spy: true });

vi.mock(import("#project/gate"), { spy: true });

/**
 * Lints a project of three parts, each failing with its first file as output,
 * the first planned one last, and returns that output and the most at once.
 */
async function lintParts(args: readonly string[], slots: number) {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
    "engrenage.config.ts": "export default {};\n",
    "src/a.ts": "export const a = 1;\n",
    "tests/a.test.ts": "export {};\n",
  });

  let running = 0;

  let peak = 0;

  vi.mocked(countProcessSlots).mockReturnValue(slots);

  vi.mocked(runGateBinary).mockImplementation(async (_root, _name, run) => {
    const file = run[indexOf(run, "--") + 1] ?? "";

    running += 1;

    peak = max(peak, running);

    await sleep(file === "engrenage.config.ts" ? 60 : 20);

    running -= 1;

    return { ok: false, output: file };
  });

  const {
    ok,
    output,
  } = await runEslintInParts(await loadConfig(project.root), args);

  expect(ok).toBe(false);

  return { output, peak };
}

const planned = join(
  ["engrenage.config.ts", "src/a.ts", "tests/a.test.ts", "package.json"],
  "\n",
);

test.each([
  {
    runs: "as many parts at once as the machine allows",
    args: [],
    slots: 2,
    peak: 2,
  },
  {
    runs: "every part at once where they all fit",
    args: [],
    slots: 8,
    peak: 4,
  },
  {
    runs: "a dry fixing run's parts side by side",
    args: ["--fix-dry-run"],
    slots: 8,
    peak: 4,
  },
  {
    runs: "a fixing run's parts one after another",
    args: ["--fix"],
    slots: 8,
    peak: 1,
  },
])(
  "runs $runs, reporting in the planned order",
  async ({ args, slots, peak }) => {
    expect(await lintParts(args, slots)).toEqual({ output: planned, peak });
  },
);
