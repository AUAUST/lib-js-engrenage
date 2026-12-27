import { afterEach, describe, expect, test, vi } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

import engrenage from "#bin/engrenage";

const config = `export default {
  format: { formatter: "former-formatter" },
  extensions: [
    {
      name: "owner",
      owns: {
        slots: {
          "fixture.current": { formerNames: ["fixture.former"] },
        },
      },
    },
    {
      name: "contributor",
      contributes: {
        "fixture.former": [{ name: "entry" }],
        "format.formatters": [
          {
            name: "current-formatter",
            formerNames: ["former-formatter"],
            package: "prettier",
            stage: "ignored-stage",
            load: () => () => undefined,
          },
        ],
      },
      batiment: {
        name: "fixture-language",
        owns: {
          slots: {
            "language.current": { formerNames: ["language.former"] },
          },
        },
        contributes: {
          "language.former": [{ name: "entry" }],
        },
      },
    },
  ],
};
`;

const findings = [
  '"fixture.former", now "fixture.current"',
  '"language.former", now "language.current"',
  '"former-formatter", now "current-formatter"',
  "the field `stage` is unknown and ignored",
];

const once = findings.map(() => 1);

const none = findings.map(() => 0);

function createProject() {
  const project = hostMetalbrain(
    createHostedProject({
      "package.json": JSON.stringify({ type: "module" }),
      "engrenage.config.ts": config,
    }),
  );

  mockCwd(project.root);

  return project;
}

function countFindings(output: string): readonly number[] {
  return findings.map((finding) => output.split(finding).length - 1);
}

async function runCounting(...args: string[]) {
  const { messages } = await runDefinition(engrenage, ...args);

  return countFindings(messages.map(({ text }) => text).join("\n"));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe(
  "findings on extensions",
  { timeout: measuredTimeout({ secondsAlone: 3 }) },
  () => {
    test("print once in a run of sync, those of a selection and of the languages included, and never in a hook", async () => {
      const project = createProject();

      expect(await runCounting("sync", "--next", "sync", "--check")).toEqual(
        once,
      );

      const { status, output } = runExecutable(
        project.root,
        ["metalbrain", "hook", "claude", "PreToolUse", "guardToolUse"],
        {
          cwd: project.root,
          tool_name: "Bash",
          tool_input: {
            command: "METALBRAIN_ISSUE_BYPASS='planning issue comment' gh api -X PATCH repos/o/r/issues/comments/9 -f body='one two three'",
          },
        },
      );

      expect(status, output).toBe(0);
      expect(countFindings(output)).toEqual(none);
    });

    test("print in the gate, but not as the commit hooks run it", async () => {
      createProject();

      expect(await runCounting("gate", "--worktree")).toEqual(once);
      expect(await runCounting("gate", "--staged", "--defer")).toEqual(none);
    });
  },
);
