import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";
import { parse } from "yaml";

import { createBacklog } from "#bin/metalbrain/backlog";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { runCommand } from "#tests/helpers/runCommand.ts";
import { runGit } from "#tests/helpers/runGit.ts";

const { commandHost } = createEngrenageHosts();

const backlog = createBacklog(commandHost);

const tools = "purpose: Tools.\nentries:\n  - id: BL-3fa9c1\n    created: 2026-11-20T00:00:00Z\n    title: A claim\n    sites: [src/a.ts:3]\n    want: [one, two]\n";

const docs = "purpose: Docs.\nentries:\n  - id: BL-0b1c2d\n    created: 2026-11-20T00:00:00Z\n    title: Document the gate\n    why: [first, second]\n";

function createProject() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module", name: "project" }),
    "engrenage.config.ts": 'export default { runtime: { node: 24 }, agents: { preferred: ["claude"] } };',
    "src/index.ts": "",
    "src/a.ts": "",
    ".ai/backlog/tools.yml": tools,
    ".ai/backlog/docs.yml": docs,
    ".ai/backlog/index.yml": "tools:\n  purpose: Tools.\n  entries: [BL-3fa9c1]\ndocs:\n  purpose: Docs.\n  entries: [BL-0b1c2d]\n",
  });

  mockCwd(project.root);

  return project;
}

describe("metalbrain backlog", { timeout: binaryTimeout }, () => {
  test("create writes the category and lists it in index.yml, refusing it once it exists", async () => {
    const project = createProject();

    await runCommand(
      "backlog",
      backlog,
      "create",
      "--category",
      "cli",
      "--purpose",
      "Command handling.",
    );

    expect(project.read(".ai/backlog/cli.yml")).toBe(
      "purpose: Command handling.\nentries: []\n",
    );

    expect(parse(project.read(".ai/backlog/index.yml"))).toEqual({
      cli: { purpose: "Command handling.", entries: [] },
      docs: { purpose: "Docs.", entries: ["BL-0b1c2d"] },
      tools: { purpose: "Tools.", entries: ["BL-3fa9c1"] },
    });

    await expect(
      runCommand(
        "backlog",
        backlog,
        "create",
        "--category",
        "cli",
        "--purpose",
        "Again.",
      ),
    ).rejects.toThrow('Backlog category "cli" already exists');
  });

  test("add appends the entry after the others and prints its ID", async () => {
    const project = createProject();

    const { messages } = await runCommand(
      "backlog",
      backlog,
      "add",
      "--category",
      "tools",
      "--title",
      "Another claim",
      "--sites",
      "src/a.ts:1,src/index.ts",
      "--why",
      "reason",
      "--want",
      "first",
      "--want",
      "second",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(id).toMatch(/^BL-[\da-f]{6}$/u);

    const created = parse(project.read(".ai/backlog/tools.yml")).entries[1]
      .created;

    expect(created).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u);

    expect(project.read(".ai/backlog/tools.yml")).toBe(
      `${tools}  - id: ${id}\n    title: Another claim\n    sites:\n      - src/a.ts:1\n      - src/index.ts\n    why: reason\n    want:\n      - first\n      - second\n    created: ${created}\n`,
    );

    expect(parse(project.read(".ai/backlog/index.yml"))).toEqual({
      docs: { purpose: "Docs.", entries: ["BL-0b1c2d"] },
      tools: { purpose: "Tools.", entries: ["BL-3fa9c1", id] },
    });
  });

  test("add writes nothing when an option breaks the schema, naming the violation", async () => {
    const project = createProject();

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "--category",
        "tools",
        "--title",
        "A claim",
        "--sites",
        "src/missing.ts:3",
      ),
    ).rejects.toThrow("site `src/missing.ts` names no file");

    expect(project.read(".ai/backlog/tools.yml")).toBe(tools);
  });

  test("add takes category and title as arguments, and stores each site form canonically", async () => {
    const project = createProject();

    project.write(
      "package.json",
      JSON.stringify({
        type: "module",
        name: "project",
        repository: "https://github.com/acme/project",
      }),
    );

    project.write("7", "");

    const { messages } = await runCommand(
      "backlog",
      backlog,
      "add",
      "tools",
      "Sited claim",
      "--sites",
      "src,src/a.ts:2-4,7,12,#12,project.13,acme/other#14,https://github.com/acme/other/issues/15,https://github.com/acme/other",
    );

    const id = messages.at(-1)?.text ?? "";

    expect(
      parse(project.read(".ai/backlog/tools.yml")).entries[1],
    ).toMatchObject({
      id,
      sites: [
        "src",
        "src/a.ts:2-4",
        "7",
        "acme/project#12",
        "acme/project#12",
        "acme/project#13",
        "acme/other#14",
        "acme/other#15",
        "acme/other",
      ],
    });
  });

  test("add refuses sites that resolve to nothing, and category and title given twice", async () => {
    const project = createProject();

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "tools",
        "A claim",
        "--sites",
        "src:3",
      ),
    ).rejects.toThrow("site `src:3` gives lines to the directory `src`");

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "tools",
        "A claim",
        "--sites",
        "src/a.ts:4-2",
      ),
    ).rejects.toThrow("site `src/a.ts:4-2` names no line range");

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "tools",
        "A claim",
        "--sites",
        "unknown.3",
      ),
    ).rejects.toThrow(
      "site `unknown.3`, written in full as `<owner>/<repo>#3`: Unknown repository `unknown`",
    );

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "tools",
        "A claim",
        "--sites",
        "src/gone/a.ts",
      ),
    ).rejects.toThrow("site `src/gone/a.ts` names no file or directory");

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "tools",
        "A claim",
        "--category",
        "docs",
      ),
    ).rejects.toThrow("The category is given both as an argument");

    await expect(
      runCommand("backlog", backlog, "add", "--title", "A claim"),
    ).rejects.toThrow("missing the category");

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "--category",
        "tools",
        "--title",
        "A claim",
        "--sites",
        "src/a.ts",
        "src/index.ts",
      ),
    ).rejects.toThrow(
      "'src/index.ts' follows the value of option '--sites <sites>'",
    );

    expect(project.read(".ai/backlog/tools.yml")).toBe(tools);
  });

  test("add states the configured word cap in its help", () => {
    const project = createProject();

    project.write(
      "engrenage.config.ts",
      'export default { runtime: { node: 24 }, agents: { preferred: ["claude"], wordCaps: { backlogEntry: 12 } } };',
    );

    const result = spawnSync(
      process.execPath,
      [getExecutable("metalbrain"), "backlog", "add", "--help"],
      {
        cwd: project.root,
        encoding: "utf-8",
      },
    );

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("at most 12 words");
  });

  test("add refuses an entry over the word cap, stating its word count and the cap", async () => {
    const project = createProject();

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "--category",
        "tools",
        "--title",
        "A claim",
        "--why",
        Array.from({ length: 120 }, () => "word").join(" "),
      ),
    ).rejects.toThrow("122 words, over the backlogEntry word cap of 100");

    expect(project.read(".ai/backlog/tools.yml")).toBe(tools);
  });

  test("move keeps the ID in the new category and drops it from the old one", async () => {
    const project = createProject();

    await runCommand(
      "backlog",
      backlog,
      "move",
      "BL-3fa9c1",
      "--category",
      "docs",
    );

    expect(parse(project.read(".ai/backlog/docs.yml"))).toEqual({
      purpose: "Docs.",
      entries: [
        {
          id: "BL-0b1c2d",
          created: "2026-11-20T00:00:00Z",
          title: "Document the gate",
          why: ["first", "second"],
        },
        {
          id: "BL-3fa9c1",
          created: "2026-11-20T00:00:00Z",
          title: "A claim",
          sites: ["src/a.ts:3"],
          want: ["one", "two"],
        },
      ],
    });

    expect(existsSync(project.resolve(".ai/backlog/tools.yml"))).toBe(false);

    const { messages } = await runCommand("backlog", backlog, "list", "docs");

    expect(messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ docs:",
      "  BL-0b1c2d Document the gate",
      "  BL-3fa9c1 A claim",
    ]);

    const flagged = await runCommand(
      "backlog",
      backlog,
      "list",
      "--category",
      "docs",
    );

    expect(flagged.messages).toEqual(messages);
  });

  test("list --full prints the category's entries as show prints them", async () => {
    createProject();

    const {
      messages,
    } = await runCommand("backlog", backlog, "list", "docs", "--full");

    const shown = await runCommand("backlog", backlog, "show", "BL-0b1c2d");

    expect(messages).toEqual(shown.messages);
  });

  test("close of a category's last entry deletes the category and its index entry", async () => {
    const project = createProject();

    await runCommand("backlog", backlog, "close", "BL-0b1c2d");

    expect(existsSync(project.resolve(".ai/backlog/docs.yml"))).toBe(false);

    expect(parse(project.read(".ai/backlog/index.yml"))).toEqual({
      tools: { purpose: "Tools.", entries: ["BL-3fa9c1"] },
    });

    const { messages } = await runCommand("backlog", backlog, "categories");

    expect(messages.map(({ text }) => text)).toEqual(["tools (1): Tools."]);
  });

  test("close of a comma-separated ID closes that entry only", async () => {
    const project = createProject();

    await runCommand("backlog", backlog, "close", "BL-0b1c2d,,");

    expect(existsSync(project.resolve(".ai/backlog/docs.yml"))).toBe(false);

    expect(project.read(".ai/backlog/tools.yml")).toBe(tools);
  });

  test("close of a live and an unknown ID closes nothing, naming the unknown one", async () => {
    const project = createProject();

    await expect(
      runCommand("backlog", backlog, "close", "BL-0b1c2d", "BL-ffffff"),
    ).rejects.toThrow(
      "No entry was closed:\n- No open backlog entry BL-ffffff",
    );

    expect(project.read(".ai/backlog/docs.yml")).toBe(docs);
  });

  test("relocate rewrites the sites under a moved directory, keeping their lines", async () => {
    const project = createProject();

    project.write("lib/a.ts", "");

    const {
      messages,
    } = await runCommand("backlog", backlog, "relocate", "src/", "lib");

    expect(messages.map(({ text }) => text)).toContain(
      "BL-3fa9c1 src/a.ts:3 → lib/a.ts:3",
    );

    expect(project.read(".ai/backlog/tools.yml")).toBe(
      tools.replace("src/a.ts:3", "lib/a.ts:3"),
    );

    await expect(
      runCommand("backlog", backlog, "relocate", "lib/a.ts", "lib/b.ts"),
    ).rejects.toThrow("site `lib/b.ts` names no file");
  });

  test("update replaces and unsets fields, and search finds the entry by any field", async () => {
    const project = createProject();

    await runCommand(
      "backlog",
      backlog,
      "update",
      "BL-3fa9c1",
      "--why",
      "a reason",
      "--unset",
      "sites",
    );

    expect(project.read(".ai/backlog/tools.yml")).toBe(
      "purpose: Tools.\nentries:\n  - id: BL-3fa9c1\n    title: A claim\n    why: a reason\n    want: [one, two]\n    created: 2026-11-20T00:00:00Z\n",
    );

    const {
      messages,
    } = await runCommand("backlog", backlog, "search", "REASON");

    expect(messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ tools:",
      "  BL-3fa9c1 A claim",
    ]);
  });

  test("add and update write facts as a list, and show prints each one", async () => {
    const project = createProject();

    await runCommand(
      "backlog",
      backlog,
      "update",
      "BL-3fa9c1",
      "--facts",
      "src/a.ts is empty, per its file",
      "--facts",
      "the gate warns only, per its config",
    );

    expect(
      parse(project.read(".ai/backlog/tools.yml")).entries[0].facts,
    ).toEqual([
      "src/a.ts is empty, per its file",
      "the gate warns only, per its config",
    ]);

    await runCommand(
      "backlog",
      backlog,
      "update",
      "BL-3fa9c1",
      "--facts",
      "one fact, per a source",
    );

    const {
      messages,
    } = await runCommand("backlog", backlog, "show", "BL-3fa9c1");

    expect(messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ tools:",
      "  BL-3fa9c1 A claim",
      "  ├ sites:",
      "  │ src/a.ts:3",
      "  ├ want:",
      "  │ one",
      "  │ two",
      "  ├ facts:",
      "  │ one fact, per a source",
      "  └ created: 2026-11-20T00:00:00Z",
    ]);

    const listed = await runCommand(
      "backlog",
      backlog,
      "list",
      "--category",
      "tools",
    );

    expect(listed.messages.map(({ text }) => text).join("\n")).not.toContain(
      "one fact",
    );
  });

  test("add writes leads, which show prints and search finds", async () => {
    createProject();

    const added = await runCommand(
      "backlog",
      backlog,
      "add",
      "--category",
      "docs",
      "--title",
      "Another claim",
      "--leads",
      "the gate skipped docs on 2026-11-20, per its log",
    );

    const id = added.messages.at(-1)?.text ?? "";

    const shown = await runCommand("backlog", backlog, "show", id);

    expect(shown.messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ docs:",
      `  ${id} Another claim`,
      "  ├ leads:",
      "  │ the gate skipped docs on 2026-11-20, per its log",
      expect.stringMatching(/^ {2}└ created: /u),
    ]);

    const found = await runCommand("backlog", backlog, "search", "skipped");

    expect(found.messages.map(({ text }) => text)).toEqual([
      "backlog:",
      "└ docs:",
      `  ${id} Another claim`,
    ]);
  });

  test("add refuses a fact over the cap, outside the entry's word cap", async () => {
    const project = createProject();

    const fact = Array.from({ length: 20 }, () => "word").join(" ");

    await runCommand(
      "backlog",
      backlog,
      "add",
      "--category",
      "tools",
      "--title",
      "Another claim",
      "--why",
      Array.from({ length: 90 }, () => "word").join(" "),
      "--facts",
      fact,
      "--facts",
      fact,
    );

    const written = project.read(".ai/backlog/tools.yml");

    await expect(
      runCommand(
        "backlog",
        backlog,
        "add",
        "--category",
        "tools",
        "--title",
        "A third claim",
        "--facts",
        `${fact} ${fact}`,
      ),
    ).rejects.toThrow("facts item 1: 40 words, over the cap of 25 per item");

    expect(project.read(".ai/backlog/tools.yml")).toBe(written);
  });

  test("add refuses an ignored site and uncitable prose, naming each field, and accepts a slash command", async () => {
    const project = createProject();

    project.write(".gitignore", "local/\n");

    project.write("local/run.md", "");

    runGit(project.root, "init", "--quiet");

    const added = runCommand(
      "backlog",
      backlog,
      "add",
      "tools",
      "Read `local/run.md:3`",
      "--sites",
      "local/run.md",
      "--want",
      "Run `/debugging`",
    );

    await expect(added).rejects.toThrow("title cites `local/run.md:3`,");

    await expect(added).rejects.toThrow("sites cites `local/run.md`,");

    await expect(added).rejects.not.toThrow("/debugging");

    expect(project.read(".ai/backlog/tools.yml")).toBe(tools);
  });

  test("add beside an entry citing the scratchpad passes, and a site of an absent lasting file resolves", async () => {
    const project = createProject();

    project.write(
      ".ai/backlog/tools.yml",
      tools.replace("A claim", "A claim of `.ai/scratchpad.md`"),
    );

    await runCommand(
      "backlog",
      backlog,
      "add",
      "tools",
      "Another claim",
      "--sites",
      ".env",
    );

    expect(project.read(".ai/backlog/tools.yml")).toContain("- .env\n");

    await expect(
      runCommand("backlog", backlog, "move", "BL-3fa9c1", "--category", "docs"),
    ).rejects.toThrow("entry BL-3fa9c1: title cites `.ai/scratchpad.md`,");
  });

  test("add into a missing category fails loudly, naming backlog create", () => {
    const project = createProject();

    const result = spawnSync(
      process.execPath,
      [
        getExecutable("metalbrain"),
        "backlog",
        "add",
        "--category",
        "cli",
        "--title",
        "A claim",
      ],
      {
        cwd: project.root,
        encoding: "utf-8",
      },
    );

    expect(result.status).toBe(1);

    expect(result.stderr).toContain(
      "pnpm metalbrain backlog create --category cli",
    );
  });
});
