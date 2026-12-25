import { afterEach, expect, test, vi } from "vitest";

import { createAgents } from "#bin/metalbrain/agents";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { commitProject } from "#tests/helpers/commitProject.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const { commandHost } = createOwnHosts();

const agents = createAgents(commandHost);

afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

async function listHints(...args: string[]) {
  const { entries } = await runDefinition(agents, "hints", ...args);

  return entries.flatMap((entry) => {
    return entry.kind === "data" ? [entry.value] : [];
  })[0];
}

test(
  "hints on the lines changed against HEAD, or on every line with --all, without failing",
  { timeout: binaryTimeout },
  async () => {
    const { project } = commitProject(
      createTemporaryProject({
        "package.json": '{"type":"module"}',
        ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
        "AGENTS.md": "# AGENTS.md\n\nAgents usually commit.\n",
      }),
    );

    project.write(
      "AGENTS.md",
      "# AGENTS.md\n\nAgents usually commit.\n\nAgents perhaps push (tags, branches).\n",
    );

    mockCwd(project.root);

    expect(await listHints()).toStrictEqual([
      {
        file: "AGENTS.md",
        line: 5,
        pattern: "hedge",
        text: "perhaps",
      },
      {
        file: "AGENTS.md",
        line: 5,
        pattern: "parenthetical",
        text: "(tags, branches)",
      },
    ]);

    expect(await listHints("--all")).toContainEqual({
      file: "AGENTS.md",
      line: 3,
      pattern: "hedge",
      text: "usually",
    });

    expect(process.exitCode).toBeUndefined();
  },
);
