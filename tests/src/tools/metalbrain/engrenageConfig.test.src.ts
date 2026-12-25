import { multiselect } from "@clack/prompts";
import { afterEach, expect, test, vi } from "vitest";

import { createMetalbrain } from "#bin/metalbrain";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { mockTerminal } from "#tests/doubles/mockTerminal.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { createSourceProvider } from "#tools/metalbrain";

vi.setConfig({ testTimeout: workflowTimeout });

vi.mock(import("@clack/prompts"), async (original) => {
  return {
    ...(await original()),
    multiselect: vi.fn(),
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

const metalbrain = createMetalbrain({
  loadProvider: () => Promise.resolve(createSourceProvider()),
});

function createProject(
  agents: string,
  files: Readonly<Record<string, string>> = {},
) {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module"}',
    "engrenage.config.ts": `export default { agents: ${agents} };\n`,
    "AGENTS.md": "# Project instructions\n",
    ...files,
  });

  runGit(project.root, "init", "--quiet");

  mockCwd(project.root);

  return project;
}

test("`agents rules` offers and installs engrenage's own rules", async () => {
  const project = createProject('{ preferred: ["claude"] }');

  mockTerminal();

  vi.mocked(multiselect).mockResolvedValue(["code-style"]);

  await runDefinition(metalbrain, "agents", "rules");

  expect(multiselect).toHaveBeenCalledWith(
    expect.objectContaining({
      options: expect.arrayContaining([
        expect.objectContaining({ value: "code-style" }),
        expect.objectContaining({ value: "prefer-toolkit" }),
      ]),
    }),
  );

  expect(project.read(".claude/rules/code-style.md")).toContain(
    "@reference @auaust/engrenage/metalbrain/rules/code-style.md",
  );

  await runDefinition(metalbrain, "agents", "rules", "add", "prefer-toolkit");

  expect(project.read(".claude/rules/prefer-toolkit.md")).toContain(
    "@reference @auaust/engrenage/metalbrain/rules/prefer-toolkit.md",
  );
});

test("`debt` lists the markers of the project's own comments", async () => {
  createProject("{}", {
    ".gitignore": "ignored/\n",
    "ignored/file.ts": "// @debt ignored marker\n",
    "scripts/probe.py": "# @debt probe marker\n",
    "src/marked.ts": "export {};\n// @debt first marker\n",
  });

  const { messages } = await runDefinition(metalbrain, "debt");

  expect(messages.map(({ text }) => text)).toEqual([
    "scripts/probe.py:1  probe marker",
    "src/marked.ts:2  first marker",
  ]);
});

test("`agents.citations` decides what a record may cite", async () => {
  const project = createProject(
    '{ preferred: ["claude"], citations: { transient: { append: "notes/" }, lasting: ["local/kept.md"] } }',
    { ".gitignore": "local/\n" },
  );

  function add(cited: string) {
    return runDefinition(
      metalbrain,
      "friction",
      "add",
      "--subject",
      cited,
      "--tried",
      `read \`${cited}\``,
      "--stopped",
      "it was gone",
    );
  }

  await expect(add("notes/plan.md")).rejects.toThrow("notes/plan.md");

  await expect(add("local/other.md")).rejects.toThrow("local/other.md");

  await add("local/kept.md");

  expect(project.read(".ai/friction.yml")).toContain("local/kept.md");
});

test("`agents.wordCaps` keeps its defaults where unset and refuses `debtEntry`", async () => {
  async function resolveWordCaps(wordCaps: string) {
    const { root } = createProject(`{ wordCaps: ${wordCaps} }`);

    const {
      wordCaps: resolved,
    } = await (await loadConfig(root)).resolve("agents");

    return resolved;
  }

  await expect(resolveWordCaps("{ backlogEntry: 12 }")).resolves.toEqual({
    mode: "warn",
    compass: 110,
    context: 120,
    doneWhen: 110,
    comment: 150,
    backlogEntry: 12,
    logEntry: 60,
  });

  await expect(resolveWordCaps("{ debtEntry: 60 }")).rejects.toThrow(
    "debtEntry",
  );
});
