import { describe, expect, test } from "vitest";

import { CommandUsageError } from "@auaust/extendo";

import { createBacklog } from "#bin/metalbrain/backlog";
import { createLogCommands, defineLogGroup } from "#bin/metalbrain/logs";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runCommand } from "#tests/helpers/runCommand.ts";

const { commandHost } = createEngrenageHosts();

const backlog = createBacklog(commandHost);

const { search } = createLogCommands(commandHost);

function hoursAgo(hours: number) {
  return `${new Date(Date.now() - hours * 3_600_000).toISOString().slice(0, 19)}Z`;
}

function createProject() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module", name: "project" }),
    "engrenage.config.ts": 'export default { runtime: { node: 24 }, agents: { preferred: ["claude"] } };',
    "src/index.ts": "",
    ".ai/backlog/cli.yml": `purpose: Commands.\nentries:\n  - id: BL-0c1100\n    created: ${hoursAgo(2)}\n    title: Output to a closed pipe crashes\n  - id: BL-0c1200\n    created: ${hoursAgo(24 * 40)}\n    title: Program wiring crashes\n  - id: BL-0c1300\n    title: Undated crash\n`,
    ".ai/backlog/index.yml": "cli:\n  purpose: Commands.\n  entries: [BL-0c1100, BL-0c1200, BL-0c1300]\n",
    ".ai/friction.yml": `entries:\n  - id: FR-000001\n    created: ${hoursAgo(2)}\n    subject: git crash\n    tried: ran it\n    stopped: reran\n  - id: FR-000002\n    created: ${hoursAgo(24 * 40)}\n    subject: zsh crash\n    tried: quoted it\n    stopped: reran\n`,
  });

  mockCwd(project.root);

  return project;
}

async function readIds(promise: ReturnType<typeof runCommand>) {
  const { messages } = await promise;

  return messages.flatMap(({ text }) => {
    return text.match(/\b(?:BL|FR)-\w{6}\b/u) ?? [];
  });
}

const friction = defineLogGroup(commandHost, { name: "friction", taps: true });

describe("metalbrain --since and --until", { timeout: binaryTimeout }, () => {
  test("backlog list keeps entries created since a duration ago, or until a date", async () => {
    createProject();

    expect(
      await readIds(runCommand("backlog", backlog, "list", "--since", "24h")),
    ).toEqual(["BL-0c1100"]);

    const until = hoursAgo(24 * 30).slice(0, 10);

    expect(
      await readIds(
        runCommand("backlog", backlog, "list", "cli", "--until", until),
      ),
    ).toEqual(["BL-0c1200"]);

    expect(await readIds(runCommand("backlog", backlog, "list"))).toHaveLength(
      3,
    );
  });

  test("a log's list combines --since and --until", async () => {
    createProject();

    expect(
      await readIds(
        runCommand(
          "friction",
          friction,
          "list",
          "--since",
          "8w",
          "--until",
          "4w",
        ),
      ),
    ).toEqual(["FR-000002"]);
  });

  test("search filters before paging and carries the bounds into its rerun", async () => {
    createProject();

    const { messages } = await runCommand(
      "search",
      search,
      "crash",
      "--since",
      "1w",
      "--limit",
      "1",
    );

    const lines = messages.map(({ text }) => text);

    expect(
      lines.filter((line) => {
        return /\b(?:BL|FR)-\w{6}\b/u.test(line) && !line.includes("more:");
      }),
    ).toHaveLength(1);

    expect(lines.at(-1)).toMatch(
      /^1 more: pnpm metalbrain search crash --since \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z --limit 1 --offset 1$/u,
    );

    expect(
      await readIds(
        runCommand("backlog", backlog, "search", "crash", "--until", "30d"),
      ),
    ).toEqual(["BL-0c1200"]);
  });

  test("an unreadable <when> is a usage error naming the accepted forms", async () => {
    createProject();

    await expect(
      runCommand("backlog", backlog, "list", "--since", "yesterday"),
    ).rejects.toThrow(CommandUsageError);

    await expect(
      runCommand("search", search, "crash", "--until", "2026-02-30"),
    ).rejects.toThrow(
      /`<n>h`, `<n>d` or `<n>w`, or an ISO 8601 date or date-time/u,
    );
  });
});
