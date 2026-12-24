import { describe, expect, test } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { bindMetalbrain } from "#tests/helpers/bindMetalbrain.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const metalbrain = bindMetalbrain();

function createProject() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module", name: "project" }),
    "engrenage.config.ts": 'export default { runtime: { node: 24 }, agents: { preferred: ["claude"] } };',
    "src/index.ts": "",
    ".ai/backlog/tools.yml": "purpose: Tools.\nentries:\n  - id: BL-3fa9c1\n    title: A claim\n",
    ".ai/backlog/index.yml": "tools:\n  purpose: Tools.\n  entries: [BL-3fa9c1]\n",
    ".ai/friction.yml": "entries:\n  - id: FR-08d2e7\n    subject: git add\n    tried: ran it\n    stopped: reran\n",
  });

  mockCwd(project.root);

  return project;
}

describe("metalbrain show", { timeout: binaryTimeout }, () => {
  test("prints entries of several kinds, each under its kind", async () => {
    createProject();

    const {
      messages,
    } = await runDefinition(metalbrain, "show", "BL-3fa9c1", "FR-08d2e7");

    expect(messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ tools:",
      "  BL-3fa9c1 A claim",
      "friction:",
      "└ FR-08d2e7 git add",
      "  tried: ran it",
      "  stopped: reran",
    ]);
  });

  test("splits comma-separated IDs, keeping their order", async () => {
    createProject();

    const {
      messages,
    } = await runDefinition(metalbrain, "show", "FR-08d2e7,", " BL-3fa9c1");

    expect(messages.map(({ text }) => text)).toEqual([
      "friction:",
      "└ FR-08d2e7 git add",
      "  tried: ran it",
      "  stopped: reran",
      "backlog:",
      "└ tools:",
      "  BL-3fa9c1 A claim",
    ]);
  });

  test("prints the entries found and lists the IDs naming no open entry, without failing", async () => {
    createProject();

    const {
      messages,
    } = await runDefinition(metalbrain, "show", "FR-ffffff", "FR-08d2e7");

    expect(messages.map(({ text }) => text)).toEqual([
      "friction:",
      "└ FR-08d2e7 git add",
      "  tried: ran it",
      "  stopped: reran",
      "Not printed:\n- No open friction entry FR-ffffff: closed, or never recorded here; find open entries with `pnpm metalbrain friction search <keyword>`",
    ]);

    expect(process.exitCode).toBeUndefined();
  });
});
