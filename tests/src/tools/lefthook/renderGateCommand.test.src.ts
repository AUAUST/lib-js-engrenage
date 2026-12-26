import { describe, expect, test } from "vitest";

import {
  claudeRuntime,
  claudeShellVariable,
} from "@auaust/metalbrain/claude/constants";

import { gateHooks } from "#tools/lefthook/constants";
import { listGateVariables } from "#tools/lefthook/utils/listGateVariables.ts";
import { renderGateCommand } from "#tools/lefthook/utils/renderGateCommand.ts";

const gate = { commands: [], hook: undefined };

describe("renderGateCommand", () => {
  test("gives agent and human commands complementary conditions", () => {
    expect(
      renderGateCommand(
        listGateVariables({ preferred: ["claude"], gate }, [claudeRuntime]),
        gateHooks["pre-commit"],
      ),
    ).toEqual({
      "engrenage": {
        only: [{ run: 'test -n "$CLAUDECODE"' }],
        run: "pnpm --silent --config.verify-deps-before-run=false engrenage gate --staged --defer",
      },
      "engrenage-local": {
        skip: [{ run: 'test -n "$CLAUDECODE"' }],
        run: "pnpm --silent --config.verify-deps-before-run=false engrenage gate --staged --defer --everyone",
      },
    });
  });

  test("joins preferred agent variables in both conditions", () => {
    expect(
      listGateVariables({ preferred: ["claude"], gate }, [claudeRuntime]),
    ).toEqual([claudeShellVariable]);

    const commands = renderGateCommand(["A", "B"], gateHooks["pre-commit"]);
    const condition = [{ run: 'test -n "$A" || test -n "$B"' }];

    expect(commands.engrenage?.only).toEqual(condition);
    expect(commands["engrenage-local"]?.skip).toEqual(condition);
  });

  test("renders only an unconditional everyone command without agent variables", () => {
    expect(renderGateCommand([], gateHooks["pre-commit"])).toEqual({
      "engrenage-local": {
        run: "pnpm --silent --config.verify-deps-before-run=false engrenage gate --staged --defer --everyone",
      },
    });
  });
});
