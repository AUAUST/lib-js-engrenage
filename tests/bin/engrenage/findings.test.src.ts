import { afterEach, describe, expect, test, vi } from "vitest";

import { filter, join, map } from "@auaust/toolkit/array";
import { includes, split } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

import engrenage from "#bin/engrenage";

const config = `import { declareObject } from "@auaust/nexus/options";

export default {
  tooling: { dirs: ["config", "config"] },
  formerOption: {},
  format: { formatter: "former-formatter" },
  extensions: [
    {
      name: "owner",
      owns: {
        keys: {
          currentOption: {
            input: "currentOption",
            load() {
              return Promise.resolve({
                declaration: declareObject({}, {
                  optional: true,
                  formerNames: ["formerOption"],
                }),
                live: false,
                resolve: (input) => input,
              });
            },
          },
        },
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
  "tooling.dirs lists config more than once",
  "currentOption",
];

const once = map(findings, () => 1);

const none = map(findings, () => 0);

function createProject(source = config) {
  const project = hostMetalbrain(
    createHostedProject({
      "package.json": JSON.stringify({ type: "module" }),
      "engrenage.config.ts": source,
    }),
  );

  linkPackage("@auaust/nexus", project.resolve("node_modules/@auaust/nexus"));
  mockCwd(project.root);

  return project;
}

function countFindings(output: string): readonly number[] {
  return map(findings, (finding) => split(output, finding).length - 1);
}

async function runCounting(...args: string[]) {
  const { messages } = await runDefinition(engrenage, ...args);

  return countFindings(
    join(
      map(messages, ({ text }) => text),
      "\n",
    ),
  );
}

function runHook(root: string) {
  return runExecutable(
    root,
    ["metalbrain", "hook", "claude", "PreToolUse", "guardToolUse"],
    {
      cwd: root,
      tool_name: "Bash",
      tool_input: {
        command: "METALBRAIN_ISSUE_BYPASS='planning issue comment' gh api -X PATCH repos/o/r/issues/comments/9 -f body='one two three'",
      },
    },
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe(
  "findings on extensions and options",
  { timeout: measuredTimeout({ secondsAlone: 3 }) },
  () => {
    test("print once in a run of sync, those of a selection and of the languages included, and never in a hook", async () => {
      const project = createProject();

      expect(await runCounting("sync", "--next", "sync", "--check")).toEqual(
        once,
      );

      const { status, output } = runHook(project.root);

      expect(status, output).toBe(0);
      expect(countFindings(output)).toEqual(none);
    });

    test("print in the gate, but not as the commit hooks run it, nor in another command", async () => {
      const project = createProject();

      expect(await runCounting("gate", "--worktree")).toEqual(once);
      expect(await runCounting("gate", "--staged", "--defer")).toEqual(none);
      linkPrettier(project.resolve("node_modules/prettier"));

      expect(await runCounting("prettier:check", "package.json")).toEqual(none);
    });

    test("print another package's instructions read through upgrades, never engrenage's own", async () => {
      const project = createProject(
        'export default { extensions: ["@fixtures/subject"] };',
      );

      project.write(
        "node_modules/@fixtures/subject/package.json",
        JSON.stringify({
          name: "@fixtures/subject",
          version: "1.0.0",
          type: "module",
          exports: { "./agents": "./agents.js" },
        }),
      );

      project.write(
        "node_modules/@fixtures/subject/agents.js",
        'export default { instructions: [{ kind: "rule", name: "subject", category: "fixture" }] };',
      );

      const { messages } = await runDefinition(engrenage, "sync");

      const notices = filter(
        map(messages, ({ text }) => text),
        (text) => includes(text, "read through upgrades"),
      );

      expect(notices).toEqual([
        expect.stringMatching(/Update @fixtures\/subject\.$/v),
      ]);
    });

    test("a refused contribution or option stops a command and a hook reading it, neither printing findings", async () => {
      const refusals = [
        [
          'extensions: [{ name: "broken", contributes: { "docs.tags": {} } }]',
          "broken contributes to `docs.tags`",
        ],
        ["github: { repositories: 1 }", "github.repositories is invalid"],
      ] as const;

      for (const [option, refusal] of refusals) {
        const project = createProject(`export default { ${option} };`);

        linkPrettier(project.resolve("node_modules/prettier"));

        await expect(
          runDefinition(engrenage, "prettier:check", "package.json"),
        ).rejects.toThrow(refusal);

        expect(runHook(project.root).output).toContain(refusal);
      }
    });
  },
);
