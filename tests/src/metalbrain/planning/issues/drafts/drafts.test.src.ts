import { assert, describe, expect, test, vi } from "vitest";

import { createCitationPolicy, loadPlanningHost } from "#metalbrain/commands";
import { fetchGithubSnapshot } from "#metalbrain/planning/issues/api/operations/fetchGithubSnapshot.ts";
import { checkIssues } from "#metalbrain/planning/issues/drafts/operations/checkIssues.ts";
import { createDraft } from "#metalbrain/planning/issues/drafts/operations/createDraft.ts";
import { publishIssues } from "#metalbrain/planning/issues/drafts/operations/publishIssues.ts";
import { readDraft } from "#metalbrain/planning/issues/drafts/operations/readDraft.ts";
import { splitBodySections } from "#metalbrain/planning/issues/drafts/utils/splitBodySections.ts";
import { citeAnything } from "#tests/doubles/citeAnything.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

function entity(name: string) {
  return {
    id: 1,
    nodeId: "N",
    name,
    description: `${name}.`,
  };
}

function field(name: string, dataType: string, options: readonly string[]) {
  return {
    ...entity(name),
    dataType,
    options: options.map((option) => {
      return {
        id: 2,
        name: option,
        description: null,
      };
    }),
  };
}

function type(name: string, pinnedFields: readonly string[]) {
  return {
    ...entity(name),
    enabled: true,
    pinnedFields,
  };
}

const snapshot = {
  repositories: {
    app: {
      repository: "AUAUST/app",
      id: 3,
      nodeId: "R",
      labels: [entity("Tests"), entity("Tooling")],
    },
  },
  organizations: {
    AUAUST: {
      types: [
        type("Plan", ["Blockers"]),
        type("Segment", ["Blockers", "Complexity"]),
        type("Task", ["Blockers", "Nature", "Complexity"]),
        type("Problem", ["Blockers", "Defect"]),
        type("Resource", ["Blockers"]),
        type("Idea", ["Blockers"]),
      ],
      fields: [
        field("Blockers", "multi_select", ["Drafting", "Open questions"]),
        field("Complexity", "single_select", ["Trivial", "Involved"]),
        field("Defect", "single_select", ["Bug", "Debt"]),
        field("Nature", "single_select", ["Chore", "Feature", "Improvement"]),
      ],
    },
  },
};

const plan = `---
title: Plan
type: Plan
labels: [Tooling]
subIssues:
  - ref: "#{new-first}"
    gist: First step
    sections: []
---

## Compass

g

## Decisions

- d

## Done when

- d
`;

const first = `---
title: First
type: Task
labels: [Tooling]
Nature: Feature
Complexity: Trivial
---

Compass: the first step

## Context

c

## Done when

- Done.
- Checked.

## Tests

- t → passes
`;

vi.mock(
  import("#metalbrain/planning/issues/api/factories/createGithubClient.ts"),
  () => {
    return {
      createGithubClient: vi.fn(async () => {
        return {} as never;
      }),
    };
  },
);

vi.mock(
  import("#metalbrain/planning/issues/api/operations/fetchGithubSnapshot.ts"),
  () => {
    return {
      fetchGithubSnapshot: vi.fn(async ({ workspace }) => {
        await workspace.filesystem.write(
          ".config/metalbrain/github.json",
          JSON.stringify(snapshot),
        );
      }),
    };
  },
);

async function createProject(
  drafts: Record<string, string>,
  { withSnapshot = true }: { withSnapshot?: boolean } = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
    }),
    ".config/metalbrain.mjs": 'export default { github: { repository: "AUAUST/app" } };',
    ...(withSnapshot && {
      ".config/metalbrain/github.json": JSON.stringify(snapshot),
    }),
    ...drafts,
  });

  return loadOwnSource(project.root);
}

describe("splitBodySections", () => {
  test("keeps a fenced heading line verbatim in its section", () => {
    expect(
      splitBodySections("## Context\n\n```md\n## Steps\n```\n## Tests"),
    ).toEqual([
      {
        name: undefined,
        lines: [""],
      },
      {
        name: "Context",
        lines: ["## Context", "", "```md", "## Steps", "```"],
      },
      {
        name: "Tests",
        lines: ["## Tests"],
      },
    ]);
  });
});

describe("createDraft", () => {
  test("fetches the GitHub snapshot when the project has none", async () => {
    vi.mocked(fetchGithubSnapshot).mockClear();

    const source = await createProject({}, { withSnapshot: false });

    expect(await createDraft(await loadPlanningHost(source), "plan", {})).toBe(
      ".ai/issues/new-plan-1.draft.md",
    );

    expect(fetchGithubSnapshot).toHaveBeenCalledTimes(1);
  });

  test("reads an existing GitHub snapshot without fetching it", async () => {
    vi.mocked(fetchGithubSnapshot).mockClear();

    const source = await createProject({});

    await createDraft(await loadPlanningHost(source), "plan", {});

    expect(fetchGithubSnapshot).not.toHaveBeenCalled();
  });

  test("writes a Task's pinned fields with their options and its skeleton, listed last in the parent plan", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
    });

    const file = await createDraft(await loadPlanningHost(source), "task", {
      parent: "new-plan",
    });

    expect(file).toBe(".ai/issues/new-task-1.draft.md");

    const content = await source.filesystem.read(file);

    expect(content).toBe(`---
title: ""
type: Task
# Options: Tests, Tooling
labels: []
# Options: Drafting, Open questions
Blockers: []
# Options: Chore, Feature, Improvement
Nature: null
# Options: Trivial, Involved
Complexity: null
subIssues: []
blockedBy: []
---

<sections>: <gist>

## Context

## Facts

<!-- Facts only for inputs this issue's work and its sub-issues' rest on that hold without a commit, date or session and whatever any decision says, beyond its ancestors' facts, which hold here too; delete it otherwise. -->

## Leads

<!-- Leads only for statements steering this issue's work that need a commit, date or session to hold, and suspicions marked as such, to check or weigh, never binding: code beside the work or supporting it, never the code it acts on, which **Context** holds; each naming where and when it was observed or what raised it, and what it bears on; delete it otherwise. -->

## Assumptions

<!-- Assumptions only for what this issue's direction, its reach, home and design, rests on unverified, each with what was read and what it bears on, for its worker to check; delete it otherwise. -->

## Decisions

<!-- Decisions only for choices binding this issue's work and every issue below it that no ancestor settles; delete it otherwise. -->

## Prerequisites

## Provides

<!-- Provides only for what a plan's Model contracts or a user-facing surface expect from this issue; delete it otherwise. -->

## Housekeeping

<!-- Housekeeping only on a parent whose own work, once its sub-issues land, is commands, checks or record edits applied without an agent; delete it otherwise. -->

## Done when

## Tests

## Planning

## Questions
`);

    const parent = await readDraft(
      source.filesystem,
      ".ai/issues/new-plan.draft.md",
    );

    expect(parent?.manifest.toJS()).toMatchObject({
      subIssues: [
        {
          ref: "#{new-first}",
          gist: "First step",
          sections: [],
        },
        {
          ref: "#{new-task-1}",
          gist: "",
          sections: [],
        },
      ],
    });

    expect(parent?.body).toContain("## Compass");
  });

  test.each([
    [
      "references and a prefixed slug",
      "#{new-plan}",
      "#{new-first}",
      "new-foo",
    ],
    ["slugs without their prefix", "plan", "first", "foo"],
  ])("takes the parent and sibling as %s", async (_, parent, after, slug) => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
    });

    await expect(
      createDraft(await loadPlanningHost(source), "task", {
        parent,
        after,
        slug,
      }),
    ).resolves.toBe(".ai/issues/new-foo.draft.md");

    const draft = await readDraft(
      source.filesystem,
      ".ai/issues/new-plan.draft.md",
    );

    expect(draft?.manifest.toJS()).toMatchObject({
      subIssues: [{ ref: "#{new-first}" }, { ref: "#{new-foo}" }],
    });
  });

  test("rejects a parent that names neither an issue nor a draft, and an all-digit slug", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
    });

    await expect(
      createDraft(await loadPlanningHost(source), "task", { parent: "#{Bad}" }),
    ).rejects.toThrow("`#{Bad}` names neither an issue");

    await expect(
      createDraft(await loadPlanningHost(source), "task", { slug: "123" }),
    ).rejects.toThrow("a bare `123` names issue #123");
  });

  test("resolves a type by its meaning or its GitHub name, in any case", async () => {
    const source = await createProject({
      ".config/metalbrain.mjs": `export default ${JSON.stringify({
        github: {
          contract: {
            types: { idea: "Suggestion" },
          },
          repository: "AUAUST/app",
        },
      })};`,
      ".config/metalbrain/github.json": JSON.stringify({
        ...snapshot,
        organizations: {
          AUAUST: {
            ...snapshot.organizations.AUAUST,
            types: snapshot.organizations.AUAUST.types.map((candidate) => {
              return candidate.name === "Idea"
                ? type("Suggestion", ["Blockers"])
                : candidate;
            }),
          },
        },
      }),
    });

    await expect(
      createDraft(await loadPlanningHost(source), "Resource", {}),
    ).resolves.toBe(".ai/issues/new-resource-1.draft.md");

    await expect(
      createDraft(await loadPlanningHost(source), "suggestion", {}),
    ).resolves.toBe(".ai/issues/new-idea-1.draft.md");

    await expect(
      createDraft(await loadPlanningHost(source), "Feature", {}),
    ).rejects.toThrow("idea (Suggestion)");
  });

  test("names the claim command when the parent has no draft", async () => {
    const source = await createProject({});

    await expect(
      createDraft(await loadPlanningHost(source), "task", { parent: "12" }),
    ).rejects.toThrow("metalbrain planning issue claim 12");
  });
});

describe("a draft citing a report file as a source", () => {
  test.each([checkIssues, publishIssues])(
    "is refused by %o, naming the citation",
    async (run) => {
      const source = await createProject({
        ".ai/issues/new-x.draft.md": first.replace(
          "- Done.",
          "- Done after `/debugging`, per `.ai/reports/run.md:3`.",
        ),
      });

      const { lines, passed } = await run(
        await loadPlanningHost(source),
        createCitationPolicy(source),
        ["new-x"],
        "worker",
      );

      expect(passed).toBe(false);

      expect(lines).toContainEqual(
        expect.stringMatching(
          /^new-x: the body cites `\.ai\/reports\/run\.md:3`, /u,
        ),
      );
    },
  );
});

describe("checkIssues", () => {
  test("takes a sub-issue whose owner is spelled in another case", async () => {
    const source = await createProject({
      ".config/metalbrain.mjs": `export default ${JSON.stringify({
        github: {
          repository: "AUAUST/app",
          repositories: { kit: "auaust/kit", other: "acme/other" },
        },
      })};`,
      ".ai/issues/new-x.draft.md": first.replace(
        "type: Task",
        "type: Task\nsubIssues: [kit.1, other.2]",
      ),
    });

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-x"],
      "worker",
    );

    const refused = lines.filter((line) => line.includes("another owner's"));

    expect(refused).toEqual([expect.stringContaining("`other.2`")]);
  });

  test("reports the quoting hint for an unquoted reference in a block list", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace(
        "type: Task",
        "type: Task\nblockedBy:\n  - #{new-foo}",
      ),
    });

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-x"],
      "worker",
    );

    expect(lines).toContainEqual(
      expect.stringContaining("YAML reads an unquoted `#` as a comment"),
    );
  });

  test("reports the quoting hint for an unquoted reference in a flow list", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace(
        "type: Task",
        "type: Task\nblockedBy: [#{new-foo}]",
      ),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x"],
        "worker",
      ),
    ).rejects.toThrow("YAML reads an unquoted `#` as a comment");
  });

  test("reports the quoting hint for a value starting with a reserved character", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace(
        "title: First",
        "title: `x` first",
      ),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x"],
        "worker",
      ),
    ).rejects.toThrow(/at line 1, column 8:[\s\S]*write the value quoted/u);
  });

  test("reports one line per manifest, contract and reference finding of a draft", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first
        .replace("Nature: Feature", "Nature: Bogus\nDefect: Bug")
        .replace("- Done.", "- Done after #{new-missing}."),
    });

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-x"],
      "worker",
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^new-x: Nature: "Bogus" is not an option of Nature/,
      ),
      expect.stringMatching(
        /^new-x: Defect: "Defect" is not a key of a Task manifest/,
      ),
      expect.stringMatching(
        /^new-x: `#\{new-missing\}` names the draft `new-missing`, outside the drafts it can resolve against/,
      ),
    ]);
  });

  test("reports one finding per missing specializing field, complexity and label of a Task", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first
        .replace("labels: [Tooling]", "labels: []")
        .replace("Nature: Feature", "Nature: null")
        .replace("Complexity: Trivial", "Complexity: null"),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-x: labels: set at least one label: use Tests, Tooling",
        "new-x: Nature: set Nature: use Chore, Feature, Improvement",
        "new-x: Complexity: set Complexity: use Trivial, Involved",
      ],
      passed: false,
    });
  });

  test("passes a Segment without Complexity", async () => {
    const source = await createProject({
      ".ai/issues/new-s.draft.md": `---
title: Segment
type: Segment
labels: [Tooling]
Complexity: null
---

Compass: the segment

## Done when

- The later items can start.
`,
    });

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-s"],
      "worker",
    );

    expect(lines.filter((line) => line.includes("Complexity"))).toEqual([]);
  });

  test("fails once per empty section of a fresh Task, and passes it filled without Planning and Questions", async () => {
    const source = await createProject({});

    const { filesystem } = source;

    const file = await createDraft(await loadPlanningHost(source), "task", {
      slug: "fresh",
    });

    const empty = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-fresh"],
      "worker",
    );

    expect(empty.passed).toBe(false);

    expect(empty.lines.filter((line) => line.includes("is empty"))).toEqual(
      [
        "Context",
        "Facts",
        "Leads",
        "Assumptions",
        "Decisions",
        "Prerequisites",
        "Provides",
        "Housekeeping",
        "Done when",
        "Tests",
        "Planning",
        "Questions",
      ].map((name) => `new-fresh: **${name}** is empty: fill it or remove it.`),
    );

    const content = await filesystem.read(file);

    assert(content !== undefined);

    await filesystem.write(
      file,
      content
        .replace('title: ""', "title: Fresh")
        .replace("labels: []", "labels: [Tests]")
        .replace("Nature: null", "Nature: Chore")
        .replace("Complexity: null", "Complexity: Involved")
        .replace("<sections>: <gist>", "Compass: fresh")
        .replace("## Context\n", "## Context\n\nc\n")
        .replace(
          /## Facts\n[^#]*/,
          "## Facts\n\n| Fact | Source |\n| - | - |\n| f | `package.json` |\n\n",
        )
        .replace(
          /## Leads\n[^#]*/,
          "## Leads\n\n- `a.ts` lacks g at 72640ef, bearing on f.\n\n",
        )
        .replace(/## Decisions\n[^#]*/, "## Decisions\n\n- x, because p.\n\n")
        .replace("## Prerequisites\n", "## Prerequisites\n\n- #12: x.\n")
        .replace(/## Assumptions\n[^#]*/, "")
        .replace(/## Provides\n[^#]*/, "")
        .replace(/## Housekeeping\n[^#]*/, "")
        .replace("## Tests\n", "## Tests\n\n- t → passes\n")
        .replace("## Done when\n", "## Done when\n\nd\n")
        .replace("\n## Planning\n\n## Questions\n", ""),
    );

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-fresh"],
        "worker",
      ),
    ).resolves.toEqual({ lines: ["new-fresh: ready"], passed: true });
  });

  test("passes Facts and Decisions made of entries, nested lists included, and fails prose around them", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace(
        "## Done when",
        "## Facts\n\nLead.\n\n1. f, per `a`.\n   - g\n\n## Decisions\n\nx, because p.\n\n## Done when",
      ),
      ".ai/issues/new-y.draft.md": first.replace(
        "## Done when",
        "## Decisions\n\n### Order\n\n- x, because p.\n\ny, because q.\n\n## Done when",
      ),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x", "new-y"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-x: **Decisions** holds no entry: rewrite it as a list, each item one decision with its premise.",
        "new-y: **Decisions** › Order holds prose after its first entry: make it an entry, one decision with its premise, or indent it under the entry it belongs to.",
      ],
      passed: false,
    });
  });

  test("warns on a section over its word cap without failing the draft", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace(
        "## Context\n\nc",
        () => `## Context\n\n${"w ".repeat(121)}`,
      ),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-x: ready",
        "new-x: warning: This issue, Context: 121 words, over the context word cap of 120. Link to where the detail lives or split it; never truncate decisions.",
      ],
      passed: true,
    });
  });

  test("writes a fresh Problem with both Leads and Fix, each under its comment, which check reads as empty and accepts together", async () => {
    const source = await createProject({});

    const file = await createDraft(await loadPlanningHost(source), "problem", {
      slug: "fresh",
    });

    const content = await source.filesystem.read(file);

    expect(content).toMatch(
      /## Leads\n\n<!-- Leads only for statements steering[^\n]*-->\n\n## Assumptions\n\n<!-- Assumptions only[^\n]*-->\n\n## Decisions\n[\s\S]*## Fix\n\n<!-- Fix exactly when the cause is identified and its fix decided[^\n]*-->\n/,
    );

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-fresh"],
      "worker",
    );

    expect(lines).toEqual(
      expect.arrayContaining([
        "new-fresh: **Leads** is empty: fill it or remove it.",
        "new-fresh: **Fix** is empty: fill it or remove it.",
      ]),
    );

    expect(lines).not.toContainEqual(expect.stringMatching(/forbid|settles/u));
  });

  test("fails an Idea asking questions without a Questions section, and passes it with one", async () => {
    const idea = `---
title: Idea
type: Idea
labels: [Tooling]
Blockers:
  - Open questions
---

## Open

o
`;

    const source = await createProject({
      ".ai/issues/new-idea.draft.md": idea,
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-idea"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-idea: Blockers has `Open questions` although no **Planning** or **Questions** is open: clear the field.",
      ],
      passed: false,
    });

    await source.filesystem.write(
      ".ai/issues/new-idea.draft.md",
      `${idea}\n## Questions\n\nq\n`,
    );

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-idea"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: ["new-idea: ready"],
      passed: true,
    });
  });

  test("fails a plan whose body holds its generated Roadmap, and passes a closed set", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan.replace(
        "## Decisions",
        "## Roadmap\n\n1. #{new-first}\n\n## Decisions",
      ),
      ".ai/issues/new-first.draft.md": first,
    });

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-plan", "new-first"],
      "worker",
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(/^new-plan: \*\*Roadmap\*\* is generated/),
      "new-first: ready",
    ]);
  });

  test("fails a header starting with a reference, naming the generated chain", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
      ".ai/issues/new-first.draft.md": first.replace(
        "Compass: the first step",
        "#207 › #212 · Compass: the first step",
      ),
    });

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-plan", "new-first"],
      "worker",
    );

    expect(lines).toContain(
      "new-first: The header starts with a reference: `publish` generates the ancestor chain `#<plan> › … › #<parent> · `, so keep only `<sections>: <gist>`.",
    );
  });

  test("resolves references and the parent against every local draft, failing what publish and walk check reject", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
      ".ai/issues/new-first.draft.md": first
        .replace(
          "Compass: the first step",
          "A plain paragraph\nover two lines.",
        )
        .replace("## Context\n\nc\n", "## Context\n\nc after #{new-plan}.\n")
        .replace("\n## Done when\n\n- Done.\n- Checked.\n", ""),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-first"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-first: **Done when** is missing: write it.",
        "new-first: The text before the first section spans several lines, but `publish` reads it as the header line: keep only `<sections>: <gist>` there and move the rest into a section.",
        "new-first: warning: A trivial leaf with at most one **Done when** clause and one **Tests** case: merge into a sibling.",
      ],
      passed: false,
    });
  });

  test("checks a draft's Provides against its local plan's Model headings, publish alike, and skips it with a note above an issue without a local parent", async () => {
    const withProvides = (heading: string) => {
      return first.replace("## Done when", () => {
        return `## Provides\n\n- ${heading}: the step\n\n## Done when`;
      });
    };

    const model = plan.replace(
      "## Done when",
      "## Storage\n\ns\n\n## Done when",
    );

    const passing = await createProject({
      ".ai/issues/new-plan.draft.md": model,
      ".ai/issues/new-first.draft.md": withProvides("Storage"),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(passing),
        citeAnything,
        ["#{new-first}", "new-first", "first"],
        "worker",
      ),
    ).resolves.toEqual({ lines: ["new-first: ready"], passed: true });

    const failing = await createProject({
      ".ai/issues/new-plan.draft.md": model,
      ".ai/issues/new-first.draft.md": withProvides("Cache"),
    });

    const refused = {
      lines: [
        "new-first: **Provides** names `Cache`, no Model section of the nearest plan: use one of its Model headings: `Storage`.",
      ],
      passed: false,
    };

    await expect(
      checkIssues(
        await loadPlanningHost(failing),
        citeAnything,
        ["new-first"],
        "worker",
      ),
    ).resolves.toEqual(refused);

    await expect(
      publishIssues(await loadPlanningHost(failing), citeAnything, ["first"]),
    ).resolves.toEqual(refused);

    const unclaimedPlan = await createProject({
      ".ai/issues/12.draft.md": withProvides("Cache"),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(unclaimedPlan),
        citeAnything,
        ["12"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "12: ready",
        "12: info: **Provides** not checked: the nearest plan, above `#12`, is not local; claim it to check them.",
      ],
      passed: true,
    });
  });

  test("prints a trivial draft leaf's merge warning without failing", async () => {
    const source = await createProject({
      ".ai/issues/new-x.draft.md": first.replace("- Checked.\n", ""),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-x"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-x: ready",
        "new-x: warning: A trivial leaf with at most one **Done when** clause and one **Tests** case: merge into a sibling.",
      ],
      passed: true,
    });
  });

  test("requires a plan's generated Roadmap through subIssues, and no Tests", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan.replace(
        /subIssues:[\s\S]*?sections: \[\]\n/,
        "",
      ),
      ".ai/issues/new-first.draft.md": first.replace(
        "\n## Tests\n\n- t → passes\n",
        "",
      ),
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-plan"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-plan: **Roadmap** is missing: list its issues in `subIssues`, which publish generates it from.",
      ],
      passed: false,
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-first"],
        "worker",
      ),
    ).resolves.toEqual({ lines: ["new-first: ready"], passed: true });
  });

  test("reports a cycle through subIssues and blockedBy", async () => {
    const source = await createProject({
      ".ai/issues/new-plan.draft.md": plan,
      ".ai/issues/new-first.draft.md": first.replace(
        "type: Task",
        'type: Task\nblockedBy: ["#{new-plan}"]',
      ),
    });

    const { lines } = await checkIssues(
      await loadPlanningHost(source),
      citeAnything,
      ["new-plan", "new-first"],
      "worker",
    );

    expect(lines).toContain(
      "new-plan: Cycle through `subIssues` or `blockedBy`: new-plan → new-first → new-plan.",
    );
  });
});

describe("without a current repository", () => {
  async function createDetachedProject(drafts: Record<string, string>) {
    return createProject({
      "package.json": JSON.stringify({ name: "@auaust/app", type: "module" }),
      ".config/metalbrain.mjs": `export default ${JSON.stringify({
        github: {
          repositories: { toolkit: "AUAUST/toolkit" },
        },
      })};`,
      ".config/metalbrain/github.json": JSON.stringify({
        ...snapshot,
        repositories: {
          toolkit: {
            ...snapshot.repositories.app,
            repository: "AUAUST/toolkit",
          },
        },
      }),
      ...drafts,
    });
  }

  test("creates a draft only in a named repository", async () => {
    const source = await createDetachedProject({});

    await expect(
      createDraft(await loadPlanningHost(source), "task", {
        slug: "x",
        repo: "toolkit",
      }),
    ).resolves.toBe(".ai/issues/toolkit.new-x.draft.md");

    await expect(
      createDraft(await loadPlanningHost(source), "task", { slug: "y" }),
    ).rejects.toThrow(
      "A draft without --repo needs the current repository: set `github.repository` in `.config/metalbrain.mjs` or add an `origin` remote; record the finding as a backlog entry naming its owner instead",
    );
  });

  test("points an unknown repository to the backlog", async () => {
    const source = await createDetachedProject({});

    await expect(
      createDraft(await loadPlanningHost(source), "task", {
        slug: "x",
        repo: "unknown",
      }),
    ).rejects.toThrow(
      "Unknown repository `unknown`; registered: toolkit (AUAUST/toolkit); record the finding as a backlog entry naming its owner instead",
    );
  });

  test("checks a prefixed draft and rejects an unprefixed one for the missing current repository", async () => {
    const source = await createDetachedProject({
      ".ai/issues/toolkit.new-x.draft.md": first,
      ".ai/issues/new-y.draft.md": first,
    });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["toolkit.new-x"],
        "worker",
      ),
    ).resolves.toEqual({ lines: ["toolkit.new-x: ready"], passed: true });

    await expect(
      checkIssues(
        await loadPlanningHost(source),
        citeAnything,
        ["new-y"],
        "worker",
      ),
    ).resolves.toEqual({
      lines: [
        "new-y: new-y needs the current repository: set `github.repository` in `.config/metalbrain.mjs` or add an `origin` remote",
      ],
      passed: false,
    });
  });
});
