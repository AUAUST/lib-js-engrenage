import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { runSync } from "#project/sync/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";

const capsFile = ".engrenage/word-caps.json";

const formerCapsFile = ".engrenage/word-budgets.json";

async function check(files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    "engrenage.config.ts": `export default { agents: { preferred: ["claude"] } };`,
    "src/index.ts": "",
    "AGENTS.md": "one two three\n",
    ".claude/rules/always.md": "four five\n",
    ".claude/rules/scoped.md": "---\npaths:\n  - src/**\n---\n\nnot loaded at start\n",
    ".claude/rules/project-map.md": "---\npaths:\n  - src/**\n---\n\ngenerated from the structure\n",
    ".claude/agents/worker.md": "---\nname: worker\n---\n\nsix seven\n",
    ...files,
  });

  const loaded = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  const [failure] = await runSync(loaded, { names: ["word-caps"] });

  const { filesystem } = loaded.context;

  const caps: unknown = JSON.parse((await filesystem.read(capsFile)) ?? "");

  return {
    failure,
    caps,
    former: await filesystem.exists(formerCapsFile),
  };
}

describe("checkWordCaps", () => {
  test("seeds a cap per role and per authored rule with paths", async () => {
    const { failure, caps } = await check({});

    expect(failure).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("lowers a cap its role or rule went under, counting only rules without paths at start", async () => {
    const { failure, caps } = await check({
      [capsFile]: JSON.stringify({
        "agent:worker": 9,
        "main": 6,
        "rule:gone": 3,
        "rule:scoped": 8,
      }),
    });

    expect(failure).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("fails on a role or rule over its cap, keeping the cap", async () => {
    const { failure, caps } = await check({
      [capsFile]: JSON.stringify({
        "agent:worker": 6,
        "main": 5,
        "rule:scoped": 3,
      }),
    });

    expect(String(failure?.error)).toContain(
      "agent:worker: 7 words, 1 over its word cap of 6",
    );

    expect(String(failure?.error)).toContain(
      "rule:scoped: 4 words, 1 over its word cap of 3",
    );

    expect(caps).toEqual({
      "agent:worker": 6,
      "main": 5,
      "rule:scoped": 3,
    });
  });

  test("seeds a missing rule cap beside existing caps", async () => {
    const { failure, caps } = await check({
      [capsFile]: JSON.stringify({ "agent:worker": 7, "main": 5 }),
    });

    expect(failure).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });
  });

  test("moves the caps of the former word-budgets file to word-caps", async () => {
    const { failure, caps, former } = await check({
      [formerCapsFile]: JSON.stringify({
        "agent:worker": 7,
        "main": 5,
        "rule:scoped": 4,
      }),
    });

    expect(failure).toBeUndefined();

    expect(caps).toEqual({
      "agent:worker": 7,
      "main": 5,
      "rule:scoped": 4,
    });

    expect(former).toBe(false);
  });
});
