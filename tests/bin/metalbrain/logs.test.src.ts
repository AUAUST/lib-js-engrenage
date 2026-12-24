import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";
import { parse } from "yaml";

import { CommandUsageError } from "@auaust/extendo";
import { get } from "@auaust/toolkit/object";

import { listBuiltins } from "#bin/metalbrain/builtins.ts";
import { createLogCommands, defineLogGroup } from "#bin/metalbrain/logs";
import { logKinds } from "#metalbrain/logs/constants";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runCommand } from "#tests/helpers/runCommand.ts";
import { commandHost } from "#tools/metalbrain";

const builtins = listBuiltins(commandHost);

const { search } = createLogCommands(commandHost);

function createProject(files: Readonly<Record<string, string>> = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module", name: "project" }),
    "engrenage.config.ts": 'export default { runtime: { node: 24 }, agents: { preferred: ["claude"] } };',
    "src/index.ts": "",
    ...files,
  });

  mockCwd(project.root);

  return project;
}

function addFriction(subject: string) {
  return runCommand(
    "friction",
    defineLogGroup(commandHost, { name: "friction", taps: true }),
    "add",
    "--subject",
    subject,
    "--tried",
    "ran it",
    "--stopped",
    "it failed; reran",
  );
}

const recordTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u;

describe("metalbrain friction", { timeout: binaryTimeout }, () => {
  test("add writes an entry with the kind's fields and prints its ID", async () => {
    const project = createProject();

    const before = Math.floor(Date.now() / 1000) * 1000;

    const { messages } = await addFriction("git add");

    const after = Date.now();

    const id = messages.at(-1)?.text ?? "";

    expect(id).toMatch(/^FR-[\da-f]{6}$/u);

    expect(parse(project.read(".ai/friction.yml"))).toEqual({
      entries: [
        {
          id,
          created: expect.stringMatching(recordTime),
          subject: "git add",
          tried: "ran it",
          stopped: "it failed; reran",
        },
      ],
    });

    const created = Date.parse(
      parse(project.read(".ai/friction.yml")).entries[0].created,
    );

    expect(created).toBeGreaterThanOrEqual(before);

    expect(created).toBeLessThanOrEqual(after);
  });

  test("add chains invocations with --next, printing each ID in order", async () => {
    const project = createProject();

    const { messages } = await runCommand(
      "friction",
      defineLogGroup(commandHost, { name: "friction", taps: true }),
      "add",
      "--subject",
      "git add",
      "--tried",
      "ran it",
      "--stopped=--next",
      "--next",
      "friction",
      "add",
      "--subject",
      "zsh globs",
      "--tried",
      "quoted it",
      "--stopped",
      "it matched",
    );

    const { entries } = parse(project.read(".ai/friction.yml"));

    expect(entries).toMatchObject([
      { subject: "git add", stopped: "--next" },
      { subject: "zsh globs", stopped: "it matched" },
    ]);

    expect(
      messages.map(({ text }) => text).filter((text) => text.startsWith("FR-")),
    ).toEqual(entries.map(({ id }: { id: string }) => id));
  });

  test("add keeps an earlier invocation's entry when a later one fails", async () => {
    const project = createProject();

    await expect(
      runCommand(
        "friction",
        defineLogGroup(commandHost, { name: "friction", taps: true }),
        "add",
        "--subject",
        "git add",
        "--tried",
        "ran it",
        "--stopped",
        "it failed",
        "--next",
        "friction",
        "add",
        "--subject",
        "zsh globs",
        "--tried",
        "quoted it",
        "--stopped",
        "word ".repeat(200),
      ),
    ).rejects.toThrow(
      /^The entry would break the rules of the friction records/u,
    );

    expect(parse(project.read(".ai/friction.yml")).entries).toMatchObject([
      { subject: "git add" },
    ]);
  });

  test("stats flags a subject with three entries as recurring", async () => {
    createProject();

    await addFriction("git add");

    await addFriction("Git add");

    await addFriction("git add");

    await addFriction("zsh globs");

    const { messages } = await runCommand(
      "friction",
      defineLogGroup(commandHost, { name: "friction", taps: true }),
      "stats",
    );

    expect(messages.map(({ text }) => text)).toEqual([
      "3 git add (recurring)",
      "1 zsh globs",
    ]);
  });

  test("update replaces only the given field, the entry still valid", async () => {
    const project = createProject();

    const { messages } = await addFriction("git add");

    const id = messages.at(-1)?.text ?? "";

    await runCommand(
      "friction",
      defineLogGroup(commandHost, { name: "friction", taps: true }),
      "update",
      id,
      "--stopped",
      "c",
    );

    expect(parse(project.read(".ai/friction.yml"))).toEqual({
      entries: [
        {
          id,
          created: expect.stringMatching(recordTime),
          subject: "git add",
          tried: "ran it",
          stopped: "c",
        },
      ],
    });

    const { messages: shown } = await runCommand(
      "friction",
      defineLogGroup(commandHost, { name: "friction", taps: true }),
      "show",
      id,
    );

    expect(shown.map(({ text }) => text)).toEqual([
      "friction:",
      `└ ${id} git add`,
      "  tried: ran it",
      "  stopped: c",
      expect.stringMatching(/^ {2}created: \S+$/u),
    ]);
  });

  test("close removes the entry, deleting the file with its last one", async () => {
    const project = createProject({
      ".ai/pending.yml": "entries:\n  - id: PD-0a0a0a\n    created: 2026-11-20T00:00:00Z\n    subject: docs\n    what: write them\n    why: out of scope\n",
    });

    const { messages } = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "list",
    );

    expect(messages.map(({ text }) => text)).toEqual([
      "pending:",
      "└ PD-0a0a0a docs: write them — out of scope",
    ]);

    await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "close",
      "PD-0a0a0a",
    );

    expect(existsSync(project.resolve(".ai/pending.yml"))).toBe(false);
  });
});

describe("metalbrain pending", { timeout: binaryTimeout }, () => {
  const entries = "entries:\n  - id: PD-0a0a0a\n    created: 2026-11-20T00:00:00Z\n    subject: docs\n    what: write them\n    why: out of scope\n    owner: AUAUST/lib-js-engrenage#913\n  - id: PD-0b0b0b\n    created: 2026-11-21T00:00:00Z\n    subject: tests\n    what: add them\n    why: out of scope\n";

  test("add writes the owner, and list and search filter by it", async () => {
    const project = createProject({ ".ai/pending.yml": entries });

    const { messages } = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "add",
      "--subject",
      "changeset",
      "--what",
      "write it",
      "--why",
      "after the review",
      "--owner",
      "BL-0c0c0c",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(parse(project.read(".ai/pending.yml")).entries[2]).toEqual({
      id,
      created: expect.stringMatching(recordTime),
      subject: "changeset",
      what: "write it",
      why: "after the review",
      owner: "BL-0c0c0c",
    });

    const listed = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "list",
      "--owner",
      "AUAUST/lib-js-engrenage#913",
    );

    expect(listed.messages.map(({ text }) => text)).toEqual([
      "pending:",
      "└ PD-0a0a0a docs: write them — out of scope — AUAUST/lib-js-engrenage#913",
    ]);

    const searched = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "search",
      "owner:BL-0c0c0c",
    );

    expect(searched.messages.map(({ text }) => text).join("\n")).toContain(id);

    expect(
      searched.messages
        .map(({ text }) => {
          return text;
        })
        .join("\n"),
    ).not.toContain("PD-0a0a0a");
  });

  test("add without --owner is a usage error, writing nothing", async () => {
    const project = createProject({ ".ai/pending.yml": entries });

    await expect(
      runCommand(
        "pending",
        defineLogGroup(commandHost, { name: "pending", taps: true }),
        "add",
        "--subject",
        "a",
        "--what",
        "b",
        "--why",
        "c",
      ),
    ).rejects.toThrow(
      new CommandUsageError("required option '--owner <text>' not specified"),
    );

    expect(project.read(".ai/pending.yml")).toBe(entries);
  });

  test("update replaces a field and removes the owner, the entry still valid", async () => {
    const project = createProject({ ".ai/pending.yml": entries });

    await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "update",
      "PD-0a0a0a",
      "--what",
      "write the guide",
      "--unset",
      "owner",
    );

    expect(parse(project.read(".ai/pending.yml")).entries[0]).toEqual({
      id: "PD-0a0a0a",
      created: "2026-11-20T00:00:00Z",
      subject: "docs",
      what: "write the guide",
      why: "out of scope",
    });

    await expect(
      runCommand(
        "pending",
        defineLogGroup(commandHost, { name: "pending", taps: true }),
        "update",
        "PD-0a0a0a",
        "--unset",
        "what",
      ),
    ).rejects.toThrow(CommandUsageError);
  });

  test("every log offers tap and merge, and a tap on a pending entry without an owner keeps it valid", async () => {
    const project = createProject({ ".ai/pending.yml": entries });

    for (const kind of logKinds) {
      const group = builtins.find(({ name }) => name === kind.name);

      const names = group?.kind === "parsing"
        ? group.subcommands.map((subcommand) => get(subcommand, "name"))
        : [];

      expect(names).toEqual(expect.arrayContaining(["close", "tap", "merge"]));
    }

    await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "tap",
      "PD-0b0b0b",
      "--note",
      "still open",
    );

    expect(parse(project.read(".ai/pending.yml")).taps).toEqual([
      {
        id: "PD-0b0b0b",
        at: expect.stringMatching(recordTime),
        note: "still open",
      },
    ]);

    const { messages } = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "list",
    );

    expect(messages.map(({ text }) => text)).toContain(
      "└ PD-0b0b0b tests: add them — out of scope (1 tap)",
    );

    const full = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "list",
      "--full",
    );

    const shown = await runCommand(
      "pending",
      defineLogGroup(commandHost, { name: "pending", taps: true }),
      "show",
      "PD-0a0a0a,PD-0b0b0b",
    );

    expect(full.messages).toEqual(shown.messages);
  });
});

describe("metalbrain discarded", { timeout: binaryTimeout }, () => {
  test("add writes facts and leads, which list leaves to show", async () => {
    const project = createProject();

    const discarded = defineLogGroup(commandHost, {
      name: "discarded",
      taps: true,
    });

    const { messages } = await runCommand(
      "discarded",
      discarded,
      "add",
      "--subject",
      "deepmerge",
      "--need",
      "merge config layers",
      "--reason",
      "unmaintained",
      "--facts",
      "last release in 2019, per npm",
      "--leads",
      "src/a.ts imports it at 72640ef",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(parse(project.read(".ai/discarded.yml")).entries[0]).toEqual({
      id,
      created: expect.stringMatching(recordTime),
      subject: "deepmerge",
      need: "merge config layers",
      reason: "unmaintained",
      facts: ["last release in 2019, per npm"],
      leads: ["src/a.ts imports it at 72640ef"],
    });

    const listed = await runCommand("discarded", discarded, "list");

    expect(listed.messages.map(({ text }) => text)).toEqual([
      "discarded:",
      `└ ${id} deepmerge: merge config layers — unmaintained`,
    ]);

    const shown = await runCommand("discarded", discarded, "show", id);

    expect(shown.messages.map(({ text }) => text)).toEqual(
      expect.arrayContaining([
        "  └ last release in 2019, per npm",
        "  leads:",
        "  └ src/a.ts imports it at 72640ef",
      ]),
    );
  });
});

describe("metalbrain missing", { timeout: binaryTimeout }, () => {
  test("add writes the capability, its need and what was done instead", async () => {
    const project = createProject();

    const { messages } = await runCommand(
      "missing",
      defineLogGroup(commandHost, { name: "missing", taps: true }),
      "add",
      "--subject",
      "deep object merge",
      "--need",
      "merge config layers",
      "--instead",
      "local helper in src/x.ts",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(id).toMatch(/^MI-[\da-f]{6}$/u);

    expect(parse(project.read(".ai/missing.yml"))).toEqual({
      entries: [
        {
          id,
          created: expect.stringMatching(recordTime),
          subject: "deep object merge",
          need: "merge config layers",
          instead: "local helper in src/x.ts",
        },
      ],
    });
  });
});

describe("metalbrain instruction-lapse", { timeout: binaryTimeout }, () => {
  const lapses = defineLogGroup(commandHost, {
    name: "instruction-lapse",
    taps: true,
  });

  test("add writes what happened and what should have, which the search of every kind finds", async () => {
    const project = createProject();

    const { messages } = await runCommand(
      "instruction-lapse",
      lapses,
      "add",
      "--subject",
      "npm used",
      "--happened",
      "ran npx vitest",
      "--expected",
      "ran pnpm exec vitest",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(id).toMatch(/^IL-[\da-f]{6}$/u);

    expect(parse(project.read(".ai/instruction-lapse.yml"))).toEqual({
      entries: [
        {
          id,
          created: expect.stringMatching(recordTime),
          subject: "npm used",
          happened: "ran npx vitest",
          expected: "ran pnpm exec vitest",
        },
      ],
    });

    const searched = await runCommand("search", search, "npx");

    expect(searched.messages.map(({ text }) => text)).toEqual([
      "instruction-lapse:",
      `└ ${id} npm used: ran npx vitest — ran pnpm exec vitest`,
    ]);
  });

  test("add without --expected is a usage error, writing nothing", async () => {
    const project = createProject();

    await expect(
      runCommand(
        "instruction-lapse",
        lapses,
        "add",
        "--subject",
        "a",
        "--happened",
        "b",
      ),
    ).rejects.toThrow(
      new CommandUsageError(
        "required option '--expected <text>' not specified",
      ),
    );

    expect(existsSync(project.resolve(".ai/instruction-lapse.yml"))).toBe(
      false,
    );
  });
});
