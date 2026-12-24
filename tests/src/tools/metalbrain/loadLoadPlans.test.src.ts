import { describe, expect, test } from "vitest";

import { loadLoadPlans } from "#metalbrain/commands";
import { countLoadWords } from "#metalbrain/instructions/utils/countLoadWords.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

const engrenage = "@auaust/engrenage/metalbrain";

const method = `${engrenage}/shared/request-analysis.md`;

const mainSession = `${engrenage}/skills/debugging/main-session.md`;

const installedMethod = ".claude/skills/debugging/request-analysis.md";

const installedMainSession = ".claude/skills/debugging/main-session.md";

function reference(name: string, body: string) {
  return `<!-- @reference ${name} -->\n\n${body}\n\n<!-- @end -->\n`;
}

const body = reference(
  `${engrenage}/skills/debugging.md`,
  `# Debugging\n\nRead \`${installedMethod}\` and \`${installedMainSession}\`.\n\n## Method\n\nThree more words.`,
);

async function plan(files: Record<string, string> = {}, extensions = "[]") {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module"}',
    "engrenage.config.ts": `export default { agents: { preferred: ["claude"] }, extensions: ${extensions} };`,
    "AGENTS.md": `Own words here.\n\n${reference(
      `${engrenage}/sections/analysis.md`,
      "## Analysis\n\nFollow `.claude/shared/request-analysis.md`.",
    )}`,
    ".claude/shared/request-analysis.md": reference(method, "One two."),
    ".claude/skills/debugging/SKILL.md": `---\nname: debugging\n---\n\n${body}`,
    [installedMethod]: reference(method, "One two."),
    [installedMainSession]: reference(mainSession, "Sessions only."),
    ".claude/agents/debugger.md": `---\nname: debugger\n---\n\n${body}`,
    ...files,
  });

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  return (await loadLoadPlans(createProjectSource(config))).get("claude") ?? [];
}

describe("loadLoadPlans", () => {
  test("states each section with its source, contributor and words, without markers or frontmatter", async () => {
    const loads = await plan();

    expect(
      loads.filter(({ activation, source }) => {
        return (
          activation.kind === "skill" &&
          /(debugging|request-analysis)\.md$/v.test(source)
        );
      }),
    ).toMatchObject([
      {
        section: ["Debugging"],
        words: 6,
        need: "always",
      },
      {
        section: ["Debugging", "Method"],
        words: 5,
        need: "always",
      },
      {
        source: method,
        section: [],
        words: 2,
        need: "always",
      },
    ]);

    expect(loads).toContainEqual({
      reader: "session",
      activation: { kind: "start" },
      need: "always",
      source: "AGENTS.md",
      section: [],
      contributor: undefined,
      generated: false,
      words: 3,
    });

    expect(loads.find(({ source }) => source === method)).toHaveProperty(
      "contributor",
      "@auaust/engrenage",
    );
  });

  test("loads a document valued `sessions` for the session running the skill and for no agent", async () => {
    const loads = await plan();

    expect(loads.filter(({ source }) => source === mainSession)).toMatchObject([
      {
        reader: "session",
        activation: { kind: "skill", name: "debugging" },
        need: "always",
      },
    ]);
  });

  test("counts a file the session and a skill always read once in the skill's total", async () => {
    const loads = await plan();

    const total = loads.filter(({ reader, activation, need }) => {
      return (
        reader === "session" &&
        need === "always" &&
        (activation.kind === "start" || activation.kind === "skill")
      );
    });

    expect(total.filter(({ source }) => source === method)).toHaveLength(2);

    expect(countLoadWords(total)).toBe(3 + 4 + 2 + 6 + 5 + 2);
  });

  test("lists no load for a declared document the rendered text no longer links", async () => {
    const loads = await plan({
      ".claude/skills/debugging/SKILL.md": reference(
        `${engrenage}/skills/debugging.md`,
        "# Debugging",
      ),
      ".claude/agents/debugger.md": "",
    });

    expect(loads.some(({ source }) => source === mainSession)).toBe(false);
  });

  test("loads an installed rule valued `always` at its reader's start and on its paths", async () => {
    const structure = `${engrenage}/rules/structure.md`;

    const loads = await plan({
      ".claude/rules/structure.md": `---\npaths:\n  - "**/*.ts"\n---\n\n${reference(structure, "Place code.")}`,
      ".claude/agents/worker.md": reference(
        `${engrenage}/skills/implement.md`,
        "Implement.",
      ),
    });

    expect(
      loads.filter(({ reader, source }) => {
        return reader === "agent:worker" && source === structure;
      }),
    ).toMatchObject([
      {
        activation: { kind: "start" },
        need: "always",
      },
      {
        activation: { kind: "paths", globs: ["**/*.ts"] },
        need: "always",
      },
    ]);
  });

  test("loads a contributed rule with the need it states for a reader of another package", async () => {
    const terms = "@fixtures/instructions/metalbrain/rules/terms.md";

    async function listNeeds(need: string) {
      const loads = await plan(
        {
          "shared/package.json": JSON.stringify({
            name: "@fixtures/instructions",
            exports: { "./metalbrain/rules/*.md": "./*.md" },
          }),
          "shared/terms.md": "---\ntitle: Terms\ndescription: Terms.\n---\n\nTerms.\n",
          ".claude/rules/terms.md": `---\npaths: [legal/**]\n---\n\n${reference(terms, "Terms.")}`,
          ".claude/skills/debugging/SKILL.md": reference(
            `${engrenage}/skills/debugging.md`,
            "Read `.claude/rules/terms.md`.",
          ),
        },
        `[{ name: "fixture", root: new URL("./shared/", import.meta.url), contributes: { "agents.instructions": [{ kind: "rule", name: "terms", category: "fixture", readers: { "skills/debugging": "${need}" } }] } }]`,
      );

      return loads
        .filter(({ activation, source }) => {
          return activation.kind === "skill" && source === terms;
        })
        .map((load) => load.need);
    }

    expect(await listNeeds("always")).toEqual(["always"]);
    expect(await listNeeds("condition")).toEqual(["condition"]);
  });

  test("loads a handwritten agent's preloaded skills at its start, their links on a condition", async () => {
    const loads = await plan({
      ".claude/skills/legal/SKILL.md": "Read `.claude/rules/terms.md`.\n",
      ".claude/rules/terms.md": "---\npaths: [legal/**]\n---\n\nTerms.\n",
      ".claude/agents/legal.md": "---\nname: legal\nskills: legal\n---\n\nAdvise.\n",
    });

    expect(
      loads.filter(({ reader, activation, source }) => {
        return (
          reader === "agent:legal" &&
          activation.kind === "start" &&
          source.startsWith(".claude/")
        );
      }),
    ).toMatchObject([
      { source: ".claude/agents/legal.md", need: "always" },
      { source: ".claude/skills/legal/SKILL.md", need: "always" },
      { source: ".claude/rules/terms.md", need: "condition" },
    ]);
  });
});
