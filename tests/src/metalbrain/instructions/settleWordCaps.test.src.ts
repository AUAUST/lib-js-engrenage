import { describe, expect, test } from "vitest";

import { checkAgentFiles } from "#metalbrain/commands";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const capsFile = ".config/metalbrain/word-caps.json";

function reference(name: string, body: string) {
  return `<!-- @reference @auaust/engrenage/metalbrain/${name}.md -->\n\n${body}\n\n<!-- @end -->\n`;
}

async function check(files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], host: { listRuleGenerators: () => [{ name: "project-map", generate: async () => [] }] } };',
    "src/index.ts": "",
    "AGENTS.md": "one two three\n",
    ".claude/rules/always.md": "four five\n",
    ".claude/rules/scoped.md": "---\npaths:\n  - src/**\n---\n\nnot loaded at start\n",
    ".claude/rules/project-map.md": "---\npaths:\n  - src/**\n---\n\ngenerated from the structure\n",
    ".claude/agents/worker.md": "---\nname: worker\n---\n\nsix seven\n",
    ...files,
  });

  const source = await loadOwnSource(project.root);

  const { filesystem } = source;

  const [failure] = await checkAgentFiles(source, {
    checks: ["word-caps"],
    reports: [],
  });

  const caps: unknown = JSON.parse((await filesystem.read(capsFile)) ?? "");

  return { error: failure?.error, caps };
}

describe("settleWordCaps", () => {
  test("seeds a cap per role and per authored rule with paths", async () => {
    const { error, caps } = await check({});

    expect(error).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("lowers a cap its role or rule went under, counting only rules without paths at start", async () => {
    const { error, caps } = await check({
      [capsFile]: JSON.stringify({
        "agent:worker": 9,
        "main": 6,
        "rule:gone": 3,
        "rule:scoped": 8,
      }),
    });

    expect(error).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("fails on a role or rule over its cap, keeping the cap", async () => {
    const { error, caps } = await check({
      [capsFile]: JSON.stringify({
        "agent:worker": 6,
        "main": 5,
        "rule:scoped": 3,
      }),
    });

    expect(String(error)).toContain(
      "agent:worker: 7 words, 1 over its word cap of 6",
    );

    expect(String(error)).toContain(
      "rule:scoped: 4 words, 1 over its word cap of 3",
    );

    expect(caps).toEqual({
      "agent:worker": 6,
      "main": 5,
      "rule:scoped": 3,
    });
  });

  test("seeds a missing rule cap beside existing caps", async () => {
    const { error, caps } = await check({
      [capsFile]: JSON.stringify({ "agent:worker": 7, "main": 5 }),
    });

    expect(error).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("counts what a role always reads beyond its file once, wherever the text sits", async () => {
    const agent = "---\nname: legal\nskills: legal\n---\n\n";

    const skill = ".claude/skills/legal/SKILL.md";

    const split = await check({
      ".claude/agents/legal.md": `${agent}six seven\n`,
      [skill]: "eight nine ten\n",
    });

    const moved = await check({
      ".claude/agents/legal.md": agent,
      [skill]: "six seven eight nine ten\n",
    });

    expect(split.caps).toMatchObject({
      "agent:legal": 10,
      "main": 5,
      "skill:legal": 8,
    });

    expect(moved.caps).toMatchObject({ "agent:legal": 10, "main": 5 });
  });

  test("leaves shared text out of a consumer's caps, still failing on its own growth", async () => {
    const caps = {
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    };

    const shared = {
      [capsFile]: JSON.stringify(caps),
      ".claude/rules/structure.md": `---\npaths:\n  - src/**\n---\n\n${reference("rules/structure", "Shared words, growing.")}`,
      ".claude/agents/worker.md": `---\nname: worker\n---\n\nsix seven\n\n${reference("skills/implement", "Shared words, growing too.")}`,
    };

    const grown = await check({
      ...shared,
      "AGENTS.md": `one two three\n\n${reference("sections/analysis", "More shared words.")}`,
    });

    expect(grown.error).toBeUndefined();
    expect(grown.caps).toEqual(caps);

    const { error } = await check({
      ...shared,
      "AGENTS.md": "one two three four\n",
    });

    expect(String(error)).toContain("main: 6 words, 1 over its word cap of 5");
  });

  test("counts the text a package ships in its own project, a path rule its role always reads included", async () => {
    const { caps } = await check({
      "package.json": JSON.stringify({
        name: "@auaust/engrenage",
        type: "module",
        exports: { "./metalbrain/*": "./data/metalbrain/*" },
      }),
      "data/metalbrain/rules/debt.md": "Place code.\n",
      "data/metalbrain/skills/implement.md": "Implement it.\n",
      ".claude/rules/debt.md": `---\npaths:\n  - src/**\n---\n\n${reference("rules/debt", "Place code.")}`,
      ".claude/agents/worker.md": `---\nname: worker\n---\n\n${reference("skills/implement", "Implement it.")}`,
    });

    expect(caps).toEqual({
      "agent:worker": 9,
      "main": 5,
      "rule:scoped": 4,
      "rule:debt": 2,
    });
  });
});
