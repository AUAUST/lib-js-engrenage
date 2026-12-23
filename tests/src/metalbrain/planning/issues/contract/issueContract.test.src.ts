import { execFileSync } from "node:child_process";

import { RequestError } from "@octokit/request-error";
import { afterEach, describe, expect, test, vi } from "vitest";

import { assemble } from "@auaust/toolkit/array";

import { createGithubClient } from "#metalbrain/planning/issues/api/factories/createGithubClient.ts";
import { checkGithubCommand } from "#metalbrain/planning/issues/contract/operations/checkGithubCommand.ts";
import { checkGithubWrite } from "#metalbrain/planning/issues/contract/operations/checkGithubWrite.ts";
import { checkIssue } from "#metalbrain/planning/issues/contract/operations/checkIssue.ts";
import { fetchIssue } from "#metalbrain/planning/issues/contract/operations/fetchIssue.ts";
import { parseDirectIssueCalls } from "#metalbrain/planning/issues/contract/operations/parseDirectIssueCalls.ts";
import { parseGithubCommand } from "#metalbrain/planning/issues/contract/operations/parseGithubCommand.ts";
import { checkEntrySections } from "#metalbrain/planning/issues/contract/utils/checkEntrySections.ts";
import { checkIssueBody } from "#metalbrain/planning/issues/contract/utils/checkIssueBody.ts";
import { checkIssueContract } from "#metalbrain/planning/issues/contract/utils/checkIssueContract.ts";
import { explainIssueBypass } from "#metalbrain/planning/issues/contract/utils/explainIssueBypass.ts";
import { formatIssueCheck } from "#metalbrain/planning/issues/contract/utils/formatIssueCheck.ts";
import { parseIssueBody } from "#metalbrain/planning/issues/contract/utils/parseIssueBody.ts";
import { renderExternalWriteMarker } from "#metalbrain/planning/issues/contract/utils/renderExternalWriteMarker.ts";
import { renderHeader } from "#metalbrain/planning/issues/contract/utils/renderHeader.ts";
import { stripHeaderChain } from "#metalbrain/planning/issues/contract/utils/stripHeaderChain.ts";
import { declareContractNames } from "#metalbrain/planning/options/config/declarers/declareContractNames.ts";
import { citeAnything } from "#tests/doubles/citeAnything.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { gitReader } from "#tools/github/adapters/gitReader.ts";

vi.stubEnv("GH_TOKEN", "t");

const contractNames = declareContractNames("sync").resolve(
  undefined,
  {},
  "contract",
);

const repositoryUrl = "https://api.github.com/repos/o/r";

const access = {
  repository: "o/r",
  client: await createGithubClient(),
  contractNames,
};

vi.unstubAllEnvs();

function registry(): Promise<ReadonlyMap<string, string>> {
  return Promise.resolve(new Map());
}

function respond(
  json: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return Promise.resolve(
    new Response(JSON.stringify(json), {
      status,
      headers: { "content-type": "application/json", ...headers },
    }),
  );
}

const task = `#10 · [Gates](https://example.com/10#gates)

## Context

Why.

## Done when

- \`a\` and b exist, see #11.

## Tests

- a → works
`;

const problem = `#10 · [Gates](https://example.com/10#gates)

## Context

Why.

## Leads

- Fails on b.
`;

const fixProblem = task.replace(
  "## Done when",
  "## Fix\n\n- Guard b.\n\n## Done when",
);

describe("parseIssueBody", () => {
  test("parses a rendered header, which stripHeaderChain removes the chain of", () => {
    const header = renderHeader(
      ["#1", "AUAUST/lib-js-toolkit#2"],
      "Compass: gist",
    );

    expect(parseIssueBody(header).header).toEqual({
      ancestors: [
        { repository: undefined, number: 1 },
        { repository: "AUAUST/lib-js-toolkit", number: 2 },
      ],
      sections: ["Compass"],
      gist: "gist",
    });

    expect(stripHeaderChain(`${header}\n\n## Context`)).toBe(
      "Compass: gist\n\n## Context",
    );
  });

  test("reads header, sections and references outside code", () => {
    const parsed = parseIssueBody(`${task}\n\`#99\`\n`);

    expect(parsed.header?.ancestors).toEqual([
      { repository: undefined, number: 10 },
    ]);

    expect(parsed.sections.map(({ name }) => name)).toEqual([
      "Context",
      "Done when",
      "Tests",
    ]);

    expect(parsed.references).toEqual([
      { repository: undefined, number: 10 },
      { repository: undefined, number: 11 },
    ]);
  });

  test("reads URLs in the header chain and the Roadmap", () => {
    const url = "https://github.com/o/app/issues";
    const body = `${url}/1 › o/lib#2 · Compass: gist\n\n## Roadmap\n\n1. ${url}/3: the step · Compass`;

    expect(parseIssueBody(body)).toMatchObject({
      header: {
        ancestors: [
          { repository: "o/app", number: 1 },
          { repository: "o/lib", number: 2 },
        ],
      },
      roadmap: [
        {
          repository: "o/app",
          number: 3,
          gist: "the step",
          sections: ["Compass"],
        },
      ],
    });

    expect(stripHeaderChain(body)).toMatch(/^Compass: gist/u);
  });

  test("reads the header past an external write marker", () => {
    const header = `${renderExternalWriteMarker("o/app")}\n\n#10 · Compass: gist`;

    expect(parseIssueBody(`${header}\n\n## Context\n\nc`)).toMatchObject({
      header: {
        ancestors: [{ repository: undefined, number: 10 }],
        sections: ["Compass"],
      },
      sections: [
        {
          name: "Context",
          content: "c",
        },
      ],
    });
  });

  test("opens no section on a heading line inside a fence", () => {
    const parsed = parseIssueBody("## Context\n\n```md\n## Steps\n```\n");

    expect(parsed.sections.map(({ name }) => name)).toEqual(["Context"]);
  });
});

describe("checkEntrySections", () => {
  function check(content: string) {
    return checkEntrySections({
      sections: [{ name: "Decisions", content: content.trim() }],
    }).map(({ message }) => message);
  }

  test("passes a lead, subsections with leads, nested and numbered lists and a fenced tree", () => {
    expect(
      check(`
Settled by the architecture review #83, accepted in full with two amendments (the console and the toolkit below); the project Compass is final as of bb9151dd.

### Order

- **Three phases, in this order**, so each later change lands on paths that no longer move:
  1. **Moves**: code relocated to the homes below (#70).
  2. **Renames**: role names to their canonical form (#84).
  3. **Declarations**, then the core work on them (#68).
- The licensing model is out of scope: #75 keeps its place.

### Homes

\`\`\`
root package
├─ src          core
└─ tests        mirrors each environment it tests
\`\`\`

1. **Environments per runtime**, so a concern stays traceable.
2. **The core stays root \`src\`**, prepared for a split.

### Core layers

Settled while shaping #68.

- **\`src/\` is ordered by layers**, so each layer builds on lower ones.

#### Foundation

- **A \`foundation\` namespace holds the primitives**, so the lowest layer stays one entry.
`),
    ).toEqual([]);
  });

  test("takes a table's rows as entries, refusing prose after them", () => {
    expect(check("| Decision | Premise |\n| - | - |\n| x | p |")).toEqual([]);

    expect(check("| Decision | Premise |\n| - | - |\n| x | p |\n\ny.")).toEqual(
      [
        "**Decisions** holds prose after its first entry: make it an entry, one decision with its premise, or indent it under the entry it belongs to.",
      ],
    );
  });

  test("passes a subsection whose entries sit under a deeper heading", () => {
    expect(check("### Core\n\n#### Layers\n\n- x, because p.")).toEqual([]);
  });

  test("refuses prose after an entry, a second lead, a long lead, other blocks and subsections without entries", () => {
    expect(
      check(`
${"a".repeat(301)}

b

- x, because p.

c

> d

### Order

${"e".repeat(151)}

- y, because q.

### Empty

f
`),
    ).toEqual([
      "**Decisions** opens with a lead of 301 characters, over 300: cut it to general grounding and move what it settles into entries, each one decision with its premise.",
      "**Decisions** holds more than one paragraph before its first entry: keep one lead paragraph and make the rest entries, each one decision with its premise.",
      "**Decisions** holds prose after its first entry: make it an entry, one decision with its premise, or indent it under the entry it belongs to.",
      "**Decisions** holds a block other than a list, a table, a lead paragraph or a code block: rewrite it as entries, each one decision with its premise.",
      "**Decisions** › Order opens with a lead of 151 characters, over 150: cut it to general grounding and move what it settles into entries, each one decision with its premise.",
      "**Decisions** › Empty holds no entry: add its entries, each one decision with its premise, or remove the heading.",
    ]);
  });

  test("refuses an entry over 40 words, its marker, table pipes and nested entries aside", () => {
    expect(
      check(
        `- ${"w ".repeat(40)}\n1. ${"w ".repeat(30)}\n   - ${"w ".repeat(41)}`,
      ),
    ).toEqual([
      "**Decisions** entry 2.1 runs 41 words, over 40: trim its verbosity first, then split what remains into separate entries, each one decision with its premise.",
    ]);

    expect(check(`| D |\n| - |\n| ${"w ".repeat(40)}|`)).toEqual([]);
  });

  test("refuses a section over 15 entries or 500 words", () => {
    expect(check(`- ${"w ".repeat(32)}\n`.repeat(15))).toEqual([]);

    expect(check(`- ${"w ".repeat(32)}\n`.repeat(16))).toEqual([
      "**Decisions** holds 16 entries, over 15: move each entry only some sub-issues need into the leaves needing it.",
      "**Decisions** runs 528 words, over 500: trim its entries' verbosity first, then move each entry only some sub-issues need into the leaves needing it.",
    ]);
  });

  test("refuses a section holding no entry", () => {
    expect(check("x, because p.")).toEqual([
      "**Decisions** holds no entry: rewrite it as a list, each item one decision with its premise.",
    ]);
  });
});

describe("checkIssueBody", () => {
  test("accepts a task", () => {
    expect(checkIssueBody(task, "task", contractNames, 0)).toEqual([]);
  });

  test("rejects a Scope section on a task, naming it", () => {
    const findings = checkIssueBody(
      `${task}\n## Scope\n\nx\n`,
      "task",
      contractNames,
      0,
    );

    expect(findings).toMatchObject([
      {
        rule: "unknown-section",
        message: expect.stringContaining("Scope"),
      },
    ]);
  });

  test("refuses Steps on every type and Checkpoint lines, naming the conversion", () => {
    for (const meaning of ["task", "problem", "segment"] as const) {
      expect(
        checkIssueBody(
          "## Context\n\nx\n\n## Steps\n\n1. Do.\n",
          meaning,
          contractNames,
          0,
        ),
      ).toEqual([
        {
          rule: "steps",
          message: expect.stringContaining("**Done when**"),
        },
      ]);
    }

    expect(
      checkIssueBody(
        `${task}\nCheckpoint: a exists.\n`,
        "task",
        contractNames,
        0,
      ),
    ).toMatchObject([{ rule: "checkpoint" }]);
  });

  test("rejects Provides and Tests on a segment", () => {
    expect(
      checkIssueBody(
        "## Context\n\nx\n\n## Provides\n\ny\n\n## Tests\n\n- t\n",
        "segment",
        contractNames,
        1,
      ),
    ).toMatchObject([
      {
        rule: "forbidden-section",
        message: expect.stringContaining("Provides"),
      },
      {
        rule: "forbidden-section",
        message: expect.stringContaining("Tests"),
      },
    ]);
  });

  test.each([
    [
      "task",
      "## Context\n\nx\n\n## Facts\n\n- f\n\n## Decisions\n\n- d\n\n## Done when\n\n- d\n",
    ],
    [
      "problem",
      "## Context\n\nx\n\n## Facts\n\n- f\n\n## Decisions\n\n- d\n\n## Done when\n\n- d\n",
    ],
    [
      "segment",
      "## Facts\n\n- f\n\n## Assumptions\n\n- a\n\n## Decisions\n\n- d\n\n## Done when\n\n- d\n",
    ],
    [
      "plan",
      "## Compass\n\nx\n\n## Facts\n\n- f\n\n## Assumptions\n\n- a\n\n## Roadmap\n\n1. #11\n\n## Decisions\n\n- d\n\n## Done when\n\n- d\n",
    ],
  ] as const)(
    "accepts Facts and Decisions on a %s, and Assumptions on a segment or plan, in contract order",
    (meaning, body) => {
      expect(checkIssueBody(body, meaning, contractNames, 1)).toEqual([]);
    },
  );

  test("rejects Goal on a plan, naming Compass", () => {
    expect(
      checkIssueBody(
        "## Goal\n\nx\n\n## Roadmap\n\n1. #11\n\n## Decisions\n\nx\n\n## Done when\n\n- d\n",
        "plan",
        contractNames,
        1,
      ),
    ).toEqual([
      {
        rule: "forbidden-section",
        message: expect.stringContaining("**Compass**"),
      },
    ]);
  });

  test("checks a body only against its declared type's contract, never a guessed one", () => {
    expect(
      checkIssueBody(`${task}\n## Scope\n\nx\n`, undefined, contractNames, 0),
    ).toEqual([]);

    expect(
      checkIssueBody(
        "## Context\n\nx\n\n## Direction\n\ny\n",
        "segment",
        contractNames,
        1,
      ),
    ).toMatchObject([
      {
        rule: "unknown-section",
        message: expect.stringContaining("Direction"),
      },
    ]);
  });

  test("accepts a Problem with Leads, with Fix and Done when, with both, and with Assumptions after Leads", () => {
    for (const body of [
      problem,
      fixProblem,
      fixProblem.replace("## Fix", "## Leads\n\n- x\n\n## Fix"),
      fixProblem.replace(
        "## Fix",
        "## Leads\n\n1. x\n\n## Assumptions\n\n1. y, read in a\n\n## Fix",
      ),
    ]) {
      expect(
        checkIssueContract(body, "problem", contractNames, {
          subIssues: 0,
          complete: true,
        }),
      ).toEqual([]);
    }
  });

  test("requires Done when on a leaf Task, and on a Problem only in a draft", () => {
    const leaf = "## Context\n\nx\n\n## Tests\n\n- t\n";

    expect(
      checkIssueContract(leaf, "task", contractNames, {
        subIssues: 0,
        complete: true,
      }),
    ).toMatchObject([
      {
        rule: "missing-section",
        message: expect.stringContaining("Done when"),
      },
    ]);

    expect(
      checkIssueContract(problem, "problem", contractNames, {
        subIssues: 0,
        complete: true,
        draft: true,
      }),
    ).toMatchObject([
      {
        rule: "missing-section",
        message: expect.stringContaining("Done when"),
      },
    ]);
  });

  test("requires Done when on a Segment, draft or published", () => {
    for (const draft of [true, false]) {
      expect(
        checkIssueContract("## Context\n\nx\n", "segment", contractNames, {
          subIssues: 1,
          complete: true,
          draft,
        }),
      ).toEqual([
        {
          rule: "missing-section",
          message: "**Done when** is missing: write it.",
        },
      ]);

      expect(
        checkIssueContract(
          "## Context\n\nx\n\n## Done when\n\n- d\n",
          "segment",
          contractNames,
          {
            subIssues: 1,
            complete: true,
            draft,
          },
        ),
      ).toEqual([]);
    }
  });

  test("accepts a parent with Done when and optional Housekeeping, accepts Tests only without Housekeeping, and rejects Housekeeping without sub-issues or unnumbered", () => {
    const parent = "## Context\n\nx\n\n## Housekeeping\n\n1. Run `pnpm engrenage sync`.\n\n## Done when\n\n- d\n";

    for (const meaning of ["task", "problem"] as const) {
      for (const body of [
        parent,
        parent.replace(/## Housekeeping\n[^#]*/, ""),
        `${parent.replace(/## Housekeeping\n[^#]*/, "")}\n## Tests\n\n- t → passes\n`,
      ]) {
        expect(
          checkIssueContract(body, meaning, contractNames, {
            subIssues: 1,
            complete: true,
          }),
        ).toEqual([]);
      }
    }

    expect(
      checkIssueContract(parent, "task", contractNames, {
        subIssues: 0,
        complete: true,
      }),
    ).toMatchObject([
      {
        rule: "forbidden-section",
        message: expect.stringContaining("sub-issues"),
      },
    ]);

    expect(
      checkIssueContract(
        `${parent.replace("1. Run", "- Run")}\n## Tests\n\n- t\n`,
        "task",
        contractNames,
        { subIssues: 1, complete: true },
      ),
    ).toMatchObject([
      {
        rule: "housekeeping-numbered",
      },
      {
        rule: "forbidden-section",
        message: expect.stringContaining("**Housekeeping** has no **Tests**"),
      },
    ]);
  });

  test("reports pending planning in Done when", () => {
    const findings = checkIssueBody(
      "## Context\n\nx\n\n## Done when\n\n- Create the tasks as sub-issues.\n",
      "task",
      contractNames,
      0,
    );

    expect(findings).toMatchObject([
      {
        rule: "pending-planning",
        message: expect.stringContaining("Planning"),
      },
    ]);
  });
});

function mockGithub(
  issues: Record<
    number,
    {
      body: string;
      type: string;
      blockers?: string[];
      complexity?: string;
      parent?: number;
      subIssues?: { number: number; state: "open" | "closed" }[];
      blockedBy?: { number: number; state: "open" | "closed" }[];
    }
  >,
) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      const [
        ,
        number,
        rest = "",
      ] = /issues\/(\d+)(\/[^?]*)?(?:\?.*)?$/.exec(url) ?? [];

      const issue = issues[Number(number)];

      let json: unknown = [];
      let status = 200;

      if (issue === undefined) {
        status = 404;
      } else if (rest === "") {
        json = {
          id: Number(number),
          node_id: `I${number}`,
          number: Number(number),
          title: "t",
          body: issue.body,
          state: "open",
          type: { name: issue.type },
        };
      } else if (rest === "/issue-field-values") {
        json = assemble(
          [
            {
              issue_field_name: "Blockers",
              multi_select_options: (issue.blockers ?? []).map((name) => {
                return { name };
              }),
            },
          ],
          issue.complexity !== undefined && [
            {
              issue_field_name: "Complexity",
              single_select_option: { name: issue.complexity },
            },
          ],
        );
      } else if (rest === "/sub_issues") {
        json = (issue.subIssues ?? []).map((child) => {
          return {
            id: child.number,
            repository_url: repositoryUrl,
            ...child,
          };
        });
      } else if (rest === "/dependencies/blocked_by") {
        json = (issue.blockedBy ?? []).map((blocker) => {
          return {
            id: blocker.number,
            repository_url: repositoryUrl,
            ...blocker,
          };
        });
      } else if (rest === "/parent") {
        if (issue.parent === undefined) {
          status = 404;
        } else {
          json = {
            number: issue.parent,
            repository_url: repositoryUrl,
          };
        }
      }

      return respond(json, status);
    }),
  );
}

describe("checkIssue", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const plan = { body: "## Compass\n\nx\n", type: "Plan" };

  const validPlan = {
    body: "## Compass\n\nx\n\n## Roadmap\n\n1. #11\n\n## Decisions\n\nx\n\n## Done when\n\n- d\n",
    type: "Plan",
    subIssues: [{ number: 11, state: "open" as const }],
  };

  test("validates a Plan normally but denies its dispatch to a worker", async () => {
    mockGithub({
      10: validPlan,
      11: {
        body: task,
        type: "Task",
        parent: 10,
      },
    });

    expect((await checkIssue(access, 10)).findings).toEqual([]);

    expect(
      (await checkIssue(access, 10, "worker", { dispatch: true })).findings,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ rule: "dispatch-type" }),
      ]),
    );

    expect(
      (await checkIssue(access, 11, "worker", { dispatch: true })).findings,
    ).toEqual([]);
  });

  test.each(["Task", "Problem"])(
    "denies open children and prerequisites of a %s leaf",
    async (type) => {
      mockGithub({
        11: {
          body: task.replace("#10 ·", "Standalone"),
          type,
          subIssues: [{ number: 12, state: "open" }],
          blockedBy: [{ number: 13, state: "open" }],
        },
      });

      const rules = (
        await checkIssue(access, 11, type === "Task" ? "worker" : "debugger", {
          dispatch: true,
        })
      ).findings.map(({ rule }) => rule);

      expect(rules).toEqual(
        expect.arrayContaining(["sub-issues", "blocked-by"]),
      );
    },
  );

  test("denies a worker a Problem without Fix, and a debugger one with it", async () => {
    mockGithub({
      11: {
        body: "## Context\n\nA failure.\n\n## Leads\n\n- x\n",
        type: "Problem",
      },
      12: {
        body: fixProblem.replace("#10 ·", "Standalone"),
        type: "Problem",
      },
    });

    expect(
      (await checkIssue(access, 11, "worker", { dispatch: true })).findings,
    ).toEqual([
      expect.objectContaining({
        rule: "audience",
        message: expect.stringContaining("debugger"),
      }),
    ]);

    expect(
      (await checkIssue(access, 11, "debugger", { dispatch: true })).findings,
    ).toEqual([]);

    expect(
      (await checkIssue(access, 12, "debugger", { dispatch: true })).findings,
    ).toEqual([
      expect.objectContaining({
        rule: "audience",
        message: expect.stringContaining("worker"),
      }),
    ]);

    expect(
      (await checkIssue(access, 12, "worker", { dispatch: true })).findings,
    ).toEqual([]);
  });

  async function listDispatchFindings(audience: "worker" | "debugger") {
    const { findings } = await checkIssue(access, 11, audience, {
      dispatch: true,
    });

    return findings;
  }

  test("sends a Problem still holding Steps to a debugger and refuses it to a worker", async () => {
    mockGithub({
      11: {
        body: "## Context\n\nA failure.\n\n## Steps\n\n1. Fix.\n",
        type: "Problem",
      },
    });

    expect(await listDispatchFindings("debugger")).toEqual([]);

    expect(await listDispatchFindings("worker")).toContainEqual(
      expect.objectContaining({ rule: "steps" }),
    );
  });

  test("denies every agent a parent holding Housekeeping, and gives a worker one without", async () => {
    mockGithub({
      11: {
        body: "## Context\n\nx\n\n## Housekeeping\n\n1. Run it.\n",
        type: "Problem",
        subIssues: [{ number: 12, state: "closed" as const }],
      },
    });

    for (const audience of ["worker", "debugger"] as const) {
      expect(await listDispatchFindings(audience)).toContainEqual(
        expect.objectContaining({
          message: expect.stringContaining("**Housekeeping**"),
        }),
      );
    }

    mockGithub({
      11: {
        body: "## Context\n\nx\n\n## Done when\n\n- d\n",
        type: "Task",
        subIssues: [{ number: 12, state: "closed" as const }],
      },
    });

    expect(await listDispatchFindings("worker")).toEqual([]);
  });

  test("a debugger may investigate below Questions while a worker may not", async () => {
    mockGithub({
      10: {
        ...validPlan,
        body: `${validPlan.body}\n## Questions\n\nq?\n`,
        blockers: ["Open questions"],
      },
      11: {
        body: problem,
        type: "Problem",
        parent: 10,
      },
    });

    expect(
      (await checkIssue(access, 11, "debugger", { dispatch: true })).findings,
    ).toEqual([]);

    expect(
      (await checkIssue(access, 11, "worker", { dispatch: true })).findings,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          rule: "open-section",
          message: expect.stringContaining("Ancestor #10"),
        }),
      ]),
    );
  });

  test.each(["worker", "debugger"] as const)(
    "%s rejects ancestor Planning, Outdated and prerequisites",
    async (audience) => {
      mockGithub({
        10: {
          ...validPlan,
          body: `${validPlan.body}\n## Planning\n\nx\n`,
          blockers: ["Open questions", "Outdated"],
          blockedBy: [{ number: 12, state: "open" }],
        },
        11: {
          body: audience === "worker" ? fixProblem : problem,
          type: "Problem",
          parent: 10,
        },
      });

      const findings = (
        await checkIssue(access, 11, audience, {
          dispatch: true,
        })
      ).findings;

      expect(findings.map(({ rule }) => rule)).toEqual(
        expect.arrayContaining(["open-section", "blockers", "blocked-by"]),
      );

      expect(
        findings.every(({ message }) => message.startsWith("Ancestor #10")),
      ).toBe(true);
    },
  );

  describe.each([true, false])(
    "open sections above the direct parent, dispatch %s",
    (dispatch) => {
      const grandparent = {
        ...validPlan,
        body: "## Compass\n\nx\n\n## Roadmap\n\n1. #10\n\n## Decisions\n\nx\n\n## Done when\n\n- d\n",
        subIssues: [{ number: 10, state: "open" as const }],
      };

      const segment = {
        body: "#9 · Context\n\n## Done when\n\n- d\n",
        type: "Segment",
        parent: 9,
        subIssues: [{ number: 11, state: "open" as const }],
      };

      const leaf = {
        body: task.replace("#10 ·", "#9 › #10 ·"),
        type: "Task",
        parent: 10,
      };

      async function expectRefused(rule: string, text: string) {
        const {
          findings,
        } = await checkIssue(access, 11, "worker", { dispatch });

        expect(findings).toContainEqual(
          expect.objectContaining({
            rule,
            message: expect.stringContaining(text),
          }),
        );
      }

      test("a grandparent's open Planning does not block the leaf", async () => {
        mockGithub({
          9: {
            ...grandparent,
            body: `${grandparent.body}\n## Planning\n\nx\n`,
            blockers: ["Open questions"],
          },
          10: segment,
          11: leaf,
        });

        expect(
          (await checkIssue(access, 11, "worker", { dispatch })).findings,
        ).toEqual([]);
      });

      test("the direct parent's open Planning still blocks the leaf", async () => {
        mockGithub({
          9: grandparent,
          10: {
            ...segment,
            body: `${segment.body}\n## Planning\n\nx\n`,
            blockers: ["Open questions"],
          },
          11: leaf,
        });

        await expectRefused("open-section", "Ancestor #10");
      });

      test("a grandparent's missing reference still blocks the leaf", async () => {
        mockGithub({
          9: {
            ...grandparent,
            body: `${grandparent.body}\nSee #99.\n`,
          },
          10: segment,
          11: leaf,
        });

        await expectRefused("missing-reference", "#99");
      });
    },
  );

  test("reports malformed ancestor sections and missing references", async () => {
    mockGithub({
      10: {
        ...validPlan,
        body: "## Compass\n\nx #99\n",
      },
      11: {
        body: task,
        type: "Task",
        parent: 10,
      },
    });

    const findings = (
      await checkIssue(access, 11, "worker", { dispatch: true })
    ).findings;

    expect(findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          rule: "missing-section",
          message: expect.stringContaining("Ancestor #10"),
        }),
        expect.objectContaining({
          rule: "missing-reference",
          message: expect.stringContaining("#99"),
        }),
      ]),
    );
  });

  test("reports cycles, mismatched chains and unavailable ancestors", async () => {
    mockGithub({
      10: {
        body: "#11 · Context\n",
        type: "Segment",
        parent: 11,
        subIssues: [{ number: 11, state: "open" }],
      },
      11: {
        body: task.replace("#10 ·", "#99 ·"),
        type: "Task",
        parent: 10,
      },
    });

    expect(
      (await checkIssue(access, 11, "worker", { dispatch: true })).findings,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          rule: "ancestor-cycle",
          message: expect.stringContaining("#11"),
        }),
        expect.objectContaining({ rule: "header-chain" }),
      ]),
    );

    mockGithub({
      11: {
        body: task,
        type: "Task",
        parent: 10,
      },
    });

    expect(
      (await checkIssue(access, 11, "worker", { dispatch: true })).findings,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          rule: "ancestor-unavailable",
          message: expect.stringContaining("Ancestor #10"),
        }),
      ]),
    );
  });

  test("a task with Questions and Blockers is valid but not ready", async () => {
    mockGithub({
      10: validPlan,
      11: {
        body: `${task.replace("#10 ·", "#10 ·")}\n## Questions\n\nq?\n`,
        type: "Task",
        blockers: ["Open questions"],
        parent: 10,
      },
    });

    const findings = (await checkIssue(access, 11)).findings;

    expect(findings.map(({ rule }) => rule)).toEqual(["open-section"]);
  });

  describe("specification readiness", () => {
    const modelPlan = {
      ...validPlan,
      body: validPlan.body.replace(
        "## Decisions",
        "## Gate contract\n\nx\n\n## Decisions",
      ),
    };

    function leaf(sections: string) {
      return `#10 · [Gates](https://example.com/10#gates)\n\n## Context\n\nWhy.\n\n${sections}`;
    }

    test("accepts Provides naming a Model heading and rejects another, listing the headings", async () => {
      mockGithub({
        10: modelPlan,
        11: {
          body: leaf(
            "## Provides\n\n- Gate contract: the step list.\n\n## Done when\n\n- a\n- b\n",
          ),
          type: "Task",
          parent: 10,
        },
        12: {
          body: leaf(
            "## Provides\n\n- Other: x.\n\n## Done when\n\n- a\n- b\n",
          ),
          type: "Task",
          parent: 10,
        },
      });

      expect((await checkIssue(access, 11)).findings).toEqual([]);

      expect((await checkIssue(access, 12)).findings).toMatchObject([
        {
          rule: "provides",
          message: expect.stringContaining("`Gate contract`"),
        },
      ]);
    });

    test("requires an expected outcome on each Tests case", async () => {
      mockGithub({
        10: modelPlan,
        11: {
          body: leaf(
            "## Done when\n\n- a\n\n## Tests\n\n- empty input → rejected\n- big input\n",
          ),
          type: "Task",
          parent: 10,
        },
      });

      expect((await checkIssue(access, 11)).findings).toMatchObject([
        {
          rule: "test-outcome",
          message: expect.stringContaining("`big input`"),
        },
      ]);
    });

    test("warns a trivial leaf with one clause to merge, without blocking dispatch", async () => {
      mockGithub({
        10: modelPlan,
        11: {
          body: leaf("## Done when\n\n- a\n"),
          type: "Task",
          parent: 10,
          complexity: "Trivial",
        },
        12: {
          body: leaf("## Done when\n\n- a\n- b\n"),
          type: "Task",
          parent: 10,
          complexity: "Trivial",
        },
      });

      const check = await checkIssue(access, 11, "worker", { dispatch: true });

      expect(check.findings).toEqual([
        expect.objectContaining({ rule: "leaf-floor", severity: "warning" }),
      ]);

      expect(formatIssueCheck(11, check)).toEqual([
        "#11 ready",
        expect.stringContaining("#11 warning: "),
      ]);

      expect((await checkIssue(access, 12)).findings).toEqual([]);
    });
  });

  test("Questions without Blockers reports the stale field", async () => {
    mockGithub({
      10: plan,
      11: {
        body: `${task}\n## Questions\n\nq?\n`,
        type: "Task",
        parent: 10,
      },
    });

    const rules = (await checkIssue(access, 11)).findings.map(
      ({ rule }) => rule,
    );

    expect(rules).toContain("stale-field");
  });

  test("Blockers asking questions without an open section reports one finding at dispatch", async () => {
    mockGithub({
      10: plan,
      11: {
        body: task,
        type: "Task",
        blockers: ["Open questions"],
        parent: 10,
      },
    });

    const rules = (
      await checkIssue(access, 11, "worker", { dispatch: true })
    ).findings.map(({ rule }) => rule);

    expect(
      rules.filter((rule) => {
        return rule === "stale-field" || rule === "blockers";
      }),
    ).toEqual(["stale-field"]);
  });

  test("a header chain naming a non-ancestor is not ready", async () => {
    mockGithub({
      10: plan,
      12: plan,
      11: {
        body: task.replace("#10 ·", "#12 ·"),
        type: "Task",
        parent: 10,
      },
    });

    const rules = (await checkIssue(access, 11)).findings.map(
      ({ rule }) => rule,
    );

    expect(rules).toContain("header-chain");
  });

  test("a problem being drafted is not ready for a debugger", async () => {
    mockGithub({
      11: {
        body: "## Context\n\nx\n",
        type: "Problem",
        blockers: ["Drafting"],
      },
    });

    const rules = (await checkIssue(access, 11, "debugger")).findings.map(
      ({ rule }) => {
        return rule;
      },
    );

    expect(rules).toEqual(["blockers"]);
  });
});

describe("fetchIssue", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const base = "https://api.github.com/repos/o/r/issues/10";

  test("merges the pages of a list route and resolves a missing parent to none", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (url === base) {
          return respond({
            id: 10,
            node_id: "I10",
            number: 10,
            title: "t",
            body: task,
            state: "open",
            type: { name: "Task" },
          });
        }

        if (url === `${base}/sub_issues`) {
          return respond(
            [
              {
                id: 11,
                number: 11,
                state: "open",
                repository_url: "https://api.github.com/repos/o/r",
              },
            ],
            200,
            {
              link: `<${base}/sub_issues?page=2>; rel="next"`,
            },
          );
        }

        if (url === `${base}/sub_issues?page=2`) {
          return respond([
            {
              id: 12,
              number: 12,
              state: "closed",
              repository_url: "https://api.github.com/repos/o/r",
            },
          ]);
        }

        if (url === `${base}/parent`) {
          return respond({ message: "Not Found" }, 404);
        }

        return respond([]);
      }),
    );

    await expect(fetchIssue(access, 10)).resolves.toMatchObject({
      subIssues: [
        { number: 11, state: "open" },
        { number: 12, state: "closed" },
      ],
      parent: undefined,
    });
  });

  test("fails on a missing issue, naming its route", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        return url === base
          ? respond({ message: "Not Found" }, 404)
          : respond([]);
      }),
    );

    await expect(fetchIssue(access, 10)).rejects.toThrow(
      "/repos/o/r/issues/10 failed with 404",
    );
  });
});

describe("parseGithubCommand", () => {
  const body = "## Context\n\nhello world";

  function readBody(command: string) {
    const writes = parseGithubCommand(command);

    expect(writes).toHaveLength(1);

    return writes[0]?.body;
  }

  test.each([
    `gh issue create --title t --body-file - <<'EOF'\n${body}\nEOF`,
    `gh issue create --title t --body "$(cat <<'EOF'\n${body}\nEOF\n)"`,
    `cat <<'EOF' | gh issue create --title t --body-file -\n${body}\nEOF`,
    `gh issue create --title t --body '${body}'`,
    `gh issue create --title t --body "${body}"`,
    `gh issue create --title t --body="${body}"`,
    `gh issue create --title t -b"${body}"`,
    `gh issue create -t -bad -b="${body}"`,
  ])("reads the body of %s", (command) => {
    expect(readBody(command)).toEqual({ kind: "text", text: body });
  });

  test("reads a body file and reports an unreadable body", () => {
    expect(readBody("gh issue edit 5 --body-file ./b.md")).toEqual({
      kind: "file",
      path: "./b.md",
    });

    expect(readBody("gh issue edit 5 --body $(cat b.md)")).toEqual({
      kind: "unreadable",
    });

    expect(readBody("gh issue edit 5 --body-file - < b.md")).toEqual({
      kind: "file",
      path: "b.md",
    });

    expect(readBody("cat b.md | gh issue edit 5 --body-file -")).toEqual({
      kind: "unreadable",
    });

    expect(
      parseGithubCommand(
        "for n in 4 5; do sed 1d .ai/issues/$n.draft.md | gh issue edit $n --body-file -; done",
      ),
    ).toMatchObject([
      {
        number: 4,
        body: { kind: "unreadable" },
      },
      {
        number: 5,
        body: { kind: "unreadable" },
      },
    ]);
  });

  test("resolves relative body files from literal `cd`s", () => {
    expect(readBody("cd sub && gh issue edit 1 --body-file body.md")).toEqual({
      kind: "file",
      path: "sub/body.md",
    });

    expect(readBody("cd /abs && cd x && gh issue edit 1 -F b.md")).toEqual({
      kind: "file",
      path: "/abs/x/b.md",
    });
  });

  test("makes relative body files after an unreadable `cd` unreadable", () => {
    expect(readBody(`cd "$S" && gh issue edit 1 --body-file body.md`)).toEqual({
      kind: "unreadable",
    });

    expect(
      readBody(`cd "$S" && gh issue edit 1 --body-file /tmp/b.md`),
    ).toEqual({ kind: "file", path: "/tmp/b.md" });

    expect(
      readBody(`cd "$S" && cd /abs && gh issue edit 1 --body-file body.md`),
    ).toEqual({ kind: "file", path: "/abs/body.md" });

    expect(
      readBody(`cd "$S" && cd sub && gh issue edit 1 --body-file body.md`),
    ).toEqual({ kind: "unreadable" });
  });

  test("reads every write of a command", () => {
    const writes = parseGithubCommand(
      [
        "# publish",
        `sed '1,/^---$/d' .ai/issues/4.draft.md | gh issue edit 4 --body-file -`,
        `gh issue edit 5 --repo o/r --title "a b" --body-file - <<'EOF'\n${body}\nEOF`,
        `true && gh issue comment 6 --body 'x'; gh issue list`,
      ].join("\n"),
    );

    expect(writes).toEqual([
      expect.objectContaining({
        action: "edit",
        number: 4,
        body: { kind: "unreadable" },
      }),
      expect.objectContaining({
        action: "edit",
        number: 5,
        repository: "o/r",
        title: "a b",
        body: { kind: "text", text: body },
      }),
      expect.objectContaining({
        action: "comment",
        number: 6,
        body: { kind: "text", text: "x" },
      }),
    ]);
  });

  test("reads the issue and repository gh reads", () => {
    const url = "https://github.com/x/y/issues/7";

    for (const [args, repository, number] of [
      [`${url} --repo o/r`, "x/y", 7],
      [`${url}#issuecomment-1`, "x/y", 7],
      ["'#7' -R github.com/o/r", "o/r", 7],
      ["toolkit.7", undefined, undefined],
    ] as const) {
      expect(parseGithubCommand(`gh issue edit ${args} --body x`)).toEqual([
        expect.objectContaining({ repository, number }),
      ]);
    }
  });

  test("never takes text inside a heredoc for a write", () => {
    expect(
      parseGithubCommand(
        `gh issue create --title t --body-file - <<'EOF'\nRun gh issue edit 5 --body x.\nEOF`,
      ),
    ).toHaveLength(1);
  });
});

describe("parseGithubCommand shell constructs", () => {
  test.each([
    "echo $(gh issue comment 5 --body x)",
    "echo `gh issue comment 5 --body x`",
    "true && A=0 gh issue comment 5 --body x",
    "gh issue create --title t --body-file - <<'EOF'\nx\nEOF",
  ])("reaches the write in %s", (command) => {
    expect(parseGithubCommand(command)).toHaveLength(1);
  });

  test("keeps a quoted `;` inside its argument", () => {
    expect(parseGithubCommand("gh issue comment 5 --body 'a; b'")).toEqual([
      expect.objectContaining({
        body: { kind: "text", text: "a; b" },
      }),
    ]);
  });

  test("checkGithubCommand denies an unterminated quote after a valid first line", async () => {
    const project = createTemporaryProject({});

    await expect(
      checkGithubCommand(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        "gh issue list\necho 'y",
        project.root,

        citeAnything,
      ),
    ).resolves.toContain("the command is not valid shell:");
  });
});

describe("formatIssueCheck", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function commitIn(root: string, message: string) {
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.com",
        "commit",
        "--quiet",
        "--allow-empty",
        "-m",
        message,
      ],
      { cwd: root, stdio: "pipe" },
    );
  }

  function createWorkingCopy(repository: string) {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ repository }),
    });

    execFileSync("git", ["init", "--quiet"], {
      cwd: project.root,
      stdio: "pipe",
    });

    commitIn(project.root, "feat: a\n\nCloses #13\nCloses #15");
    commitIn(project.root, "cq: b\n\nTowards #11");

    return project.root;
  }

  function checkoutAt(root: string, repository = "o/r") {
    return [
      {
        repository,
        root,
        ref: "HEAD",
        listCommits: () => gitReader.listIssueCommits(root, "HEAD"),
      },
    ];
  }

  test("reports related issues by state, counting local closes, and commits towards it", async () => {
    mockGithub({
      11: {
        body: task.replace("#10 ·", "Standalone"),
        type: "Task",
        subIssues: [
          { number: 12, state: "closed" },
          { number: 13, state: "open" },
          { number: 14, state: "open" },
        ],
        blockedBy: [{ number: 15, state: "open" }],
      },
    });

    const root = createWorkingCopy("o/r");

    const check = await checkIssue(access, 11, "worker", {
      dispatch: true,
      checkouts: checkoutAt(root),
    });

    const [closing, towards] = execFileSync(
      "git",
      ["log", "--format=%h", "--reverse"],
      {
        cwd: root,
        encoding: "utf-8",
        stdio: "pipe",
      },
    )
      .trim()
      .split("\n");

    expect(formatIssueCheck(11, check)).toEqual([
      "#11 has open sub-issues to walk first: #14",
      `#11 has sub-issues closed by unpushed commits: #13 (${closing})`,
      "#11 has sub-issues closed on GitHub: #12",
      `#11 was blocked by issues closed by unpushed commits: #15 (${closing})`,
      `#11 has a commit towards it: ${towards} cq: b`,
      "#11 itself: #11 has open sub-issue #14: finish it first.",
    ]);
  });

  test("ignores local commits of another repository and reports a local close of the issue itself", async () => {
    const standalone = {
      body: task.replace("#10 ·", "Standalone"),
      type: "Task",
    };

    mockGithub({ 11: standalone, 13: standalone });

    const own = await checkIssue(access, 13, "worker", {
      checkouts: checkoutAt(createWorkingCopy("o/r")),
    });

    expect(own.findings).toMatchObject([
      {
        rule: "state",
        message: expect.stringContaining("closed by unpushed commit"),
      },
    ]);

    const foreign = await checkIssue(access, 13, "worker", {
      checkouts: checkoutAt(createWorkingCopy("x/y"), "x/y"),
    });

    expect(formatIssueCheck(13, foreign)).toEqual(["#13 ready"]);
  });

  test("reads the issue itself as open when its closing commit is pushed", async () => {
    const standalone = {
      body: task.replace("#10 ·", "Standalone"),
      type: "Task",
    };

    mockGithub({ 11: standalone, 13: standalone });

    const root = createWorkingCopy("o/r");

    execFileSync("git", ["update-ref", "refs/remotes/origin/main", "HEAD"], {
      cwd: root,
      stdio: "pipe",
    });

    const check = await checkIssue(access, 13, "worker", {
      checkouts: checkoutAt(root),
    });

    expect(formatIssueCheck(13, check)).toEqual(["#13 ready"]);
  });
});

describe("checkGithubWrite", () => {
  const draft = ".ai/issues/5.draft.md";
  const command = `gh issue edit 5 --repo o/r --body-file ${draft}`;

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  function mockProblem() {
    vi.stubEnv("GH_TOKEN", "t");

    mockGithub({
      5: { body: "", type: "Problem" },
    });
  }

  test("checks a draft file as a direct write of its content against the issue's type", async () => {
    mockProblem();

    const project = createTemporaryProject({
      [draft]: `${task}\n## Scope\n\nx\n`,
    });

    await expect(
      checkGithubWrite(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        command,
        project.root,

        citeAnything,
      ),
    ).resolves.toContain("Scope");

    project.write(draft, task);

    await expect(
      checkGithubWrite(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        command,
        project.root,

        citeAnything,
      ),
    ).resolves.toBeUndefined();
  });

  test("checks a write to an issue's URL against that issue", async () => {
    mockProblem();

    const project = createTemporaryProject({
      "package.json": '{"repository":"github:o/r"}',
      [draft]: task,
    });

    await checkGithubWrite(
      {
        git: gitReader,
        options: { contract: contractNames, repositories: registry },
      },
      `gh issue edit https://github.com/x/y/issues/5 --body-file ${draft}`,
      project.root,

      citeAnything,
    );

    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toContainEqual(
      expect.stringContaining("/repos/x/y/issues/5"),
    );
  });

  test("reads a body file relative to a literal `cd`", async () => {
    mockProblem();

    const project = createTemporaryProject({ "sub/body.md": task });

    await expect(
      checkGithubWrite(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        "cd sub && gh issue edit 5 --repo o/r --body-file body.md",
        project.root,

        citeAnything,
      ),
    ).resolves.toBeUndefined();
  });

  test("names a missing draft", async () => {
    await expect(
      checkGithubWrite(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        command,
        createTemporaryProject().root,

        citeAnything,
      ),
    ).resolves.toContain(`\`${draft}\` does not exist`);
  });
});

describe("checkGithubCommand", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  function check(command: string) {
    return checkGithubCommand(
      {
        git: gitReader,
        options: { contract: contractNames, repositories: registry },
      },
      command,
      createTemporaryProject().root,

      citeAnything,
    );
  }

  test.each([
    ["gh issue view 5 --json body", "planning issue read"],
    ["gh issue view 5 --comments", "`--comments`"],
    ["gh api repos/{owner}/{repo}/issues/5", "planning issue read"],
    [
      "for n in 4 5; do gh api repos/o/r/issues/$n/sub_issues; done",
      "`--tree`",
    ],
    ["gh api repos/o/r/issues/5/parent --jq .number", "planning issue read"],
    [
      "gh api repos/o/r/issues/5/dependencies/blocked_by",
      "planning issue read",
    ],
    ["gh api repos/o/r/issues/5/comments", "`--comments`"],
    [
      'gh api graphql -f query=\'{ repository(owner:"o", name:"r") { issue(number: 5) { title } } }\'',
      "planning issue read",
    ],
    ["x=$(gh issue view 5 --json body)", "planning issue read"],
    ["gh issue list --state all --search cache", "planning issue search"],
    ["gh issue status", "planning issue search"],
    ["gh search issues cache --repo o/r", "planning issue search"],
    ["gh api 'search/issues?q=cache'", "planning issue search"],
    [
      "gh api graphql -f query='{ search(query: \"x\", type: ISSUE, first: 5) { nodes { __typename } } }'",
      "planning issue search",
    ],
    ["gh issue create --title x --body y", "planning issue create"],
    ["gh api repos/o/r/issues -f title=x", "planning issue create"],
    ["gh issue edit 5 --add-label CLI", "planning issue claim"],
    ["gh issue reopen 5", "planning issue claim"],
    ["gh api -X PATCH repos/o/r/issues/5 -f body=x", "planning issue claim"],
    [
      "gh api -X DELETE repos/o/r/issues/5/sub_issue -F sub_issue_id=7",
      "planning issue claim",
    ],
    [
      "gh api graphql -f query='mutation { addSubIssue(input: {}) { issue { id } } }'",
      "planning issue claim",
    ],
    [
      "gh api -X DELETE repos/o/r/issues/5/issue-field-values/3",
      "planning issue claim",
    ],
    ["gh issue comment 5 --body x", "planning issue comment"],
    [
      "gh api -X PATCH repos/o/r/issues/comments/9 -f body=x",
      "planning issue comment",
    ],
    [
      "gh api graphql -f query='mutation { addComment(input: {}) { clientMutationId } }'",
      "planning issue comment",
    ],
    ["gh issue close 5 --comment done", "planning issue close"],
    [
      "gh api -X PATCH repos/o/r/issues/5 -f state=closed",
      "planning issue close",
    ],
    ["gh issue delete 5", "only the user"],
    ["gh issue pin 5", "only the user"],
    ["gh api -X PUT repos/o/r/issues/5/lock", "only the user"],
    [
      "gh api graphql -f query='mutation { transferIssue(input: {}) { issue { id } } }'",
      "only the user",
    ],
  ])("refuses `%s`, naming %s", async (command, named) => {
    const reason = await check(command);

    expect(reason).toContain(named);

    expect(reason).not.toContain("METALBRAIN_ISSUE_BYPASS");
  });

  test.each([
    "gh api repos/{owner}/{repo}/issues/12/timeline",
    "gh api repos/o/r/issues/12/reactions",
    "gh api repos/o/r/issues/events",
    "gh pr view 5",
    "METALBRAIN_ISSUE_BYPASS='planning issue read' gh issue view 5",
    "METALBRAIN_ISSUE_BYPASS='planning issue search' gh api search/issues -f q=x | head",
    "METALBRAIN_ISSUE_BYPASS='planning issue publish' gh api -X DELETE repos/o/r/issues/5/sub_issue -F sub_issue_id=7",
    "METALBRAIN_ISSUE_BYPASS='planning issue close' gh api -X PATCH repos/o/r/issues/5 -f state=closed",
  ])("lets `%s` pass", async (command) => {
    await expect(check(command)).resolves.toBeUndefined();
  });

  test.each([
    [
      "METALBRAIN_ISSUE_BYPASS='planning issue publish' gh api -X PATCH repos/o/r/issues/12 --input b.json",
      "`gh issue edit`",
    ],
    [
      "METALBRAIN_ISSUE_BYPASS='planning issue comment' gh api repos/o/r/issues/12/comments --input c.json",
      "`gh issue comment`",
    ],
    [
      "METALBRAIN_ISSUE_BYPASS='planning issue publish' gh api graphql -f query='mutation { updateIssue(input: {id: \"I\", body: \"x\"}) { clientMutationId } }'",
      "`gh issue edit`",
    ],
  ])(
    "refuses the bypassed text write `%s`, naming %s",
    async (command, form) => {
      const reason = await check(command);

      expect(reason).toContain(form);

      expect(reason).not.toContain("METALBRAIN_ISSUE_BYPASS");
    },
  );

  describe("judges a bypassed write against the issue contract", () => {
    const broken = `${task}\n## Scope\n\nx\n`;

    function judge(command: string) {
      vi.stubEnv("GH_TOKEN", "t");

      mockGithub({
        12: { body: "", type: "Problem" },
      });

      const project = createTemporaryProject({
        "broken.md": broken,
        "valid.md": task,
      });

      return checkGithubCommand(
        {
          git: gitReader,
          options: { contract: contractNames, repositories: registry },
        },
        `METALBRAIN_ISSUE_BYPASS='planning issue publish' ${command}`,
        project.root,

        citeAnything,
      );
    }

    test.each([
      "gh issue edit 12 --repo o/r --body-file broken.md",
      `/opt/homebrew/bin/gh issue edit 12 --repo o/r --body '${broken}'`,
      "gh api -X PATCH repos/o/r/issues/12 -F body=@broken.md",
      `gh api -X PATCH repos/o/r/issues/12 -f title=t -f body='${broken}'`,
      `gh api -XPATCH repos/o/r/issues/12 -fbody='${broken}'`,
      "gh api -X PATCH repos/o/r/issues/12 -F=body=@broken.md",
    ])("denies `%s` for its finding", async (command) => {
      const reason = await judge(command);

      expect(reason).toContain("breaks the issue contract");

      expect(reason).not.toContain("planning issue claim");
    });

    test.each([
      "gh api -X PATCH repos/o/r/issues/12 -F body=@valid.md",
      `gh api -X PATCH repos/o/r/issues/12 -f body='${task}'`,
      "gh api repos/o/r/issues -f title=t -F body=@valid.md",
    ])("lets `%s` pass", async (command) => {
      await expect(judge(command)).resolves.toBeUndefined();
    });
  });
});

describe("parseDirectIssueCalls", () => {
  test("lists a call in a command substitution once", () => {
    expect(
      parseDirectIssueCalls(
        "x=$(gh issue view 5) echo $(gh api repos/o/r/issues/5)",
      ),
    ).toHaveLength(2);
  });
});

describe("explainIssueBypass", () => {
  test("names the escape marker only when a GitHub request failed", () => {
    const request = new RequestError("Bad gateway", 502, {
      request: {
        method: "GET",
        url: "https://api.github.com",
        headers: {},
      },
    });

    expect(
      explainIssueBypass("comment", new Error("failed", { cause: request })),
    ).toContain("`METALBRAIN_ISSUE_BYPASS='planning issue comment'`");

    expect(explainIssueBypass("comment", new Error("no body"))).toBeUndefined();
  });
});
