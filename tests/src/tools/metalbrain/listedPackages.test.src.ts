import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { defineInstruction } from "@auaust/metalbrain/instructions";
import metalbrain from "@auaust/metalbrain/package.json" with { type: "json" };
import { filter, map } from "@auaust/toolkit/array";

import { loadConfig, type Extension } from "#project/config";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

const name = "@fixtures/subject";

const directory = `node_modules/${name}`;

const entries = `[
  { kind: "rule", name: "subject", category: "fixture", title: "Subject", description: "The subject.", paths: ["subject/**"], body: { text: "rules/subject" } },
  { kind: "skill", name: "guide", category: "fixture", title: "Subject", description: "The subject.", body: { text: "skills/guide" } },
  { kind: "agent", name: "guide-agent", category: "fixture", title: "Guide", description: "Guides.", body: { text: "skills/guide" } },
]`;

const instructions = `{ version: "2.0", entries: ${entries} }`;

const body = "Know the subject.\n";

function config(extensions: string): string {
  return `export default { agents: { preferred: ["claude"] }, extensions: [${extensions}] };`;
}

function createProject({
  extensions = JSON.stringify(name),
  payload = `export default { instructions: ${instructions} };`,
  exports = { "./agents": "./agents.js" },
}: {
  extensions?: string;
  payload?: string;
  exports?: Record<string, string>;
} = {}) {
  return hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/engrenage.ts": config(extensions),
      "AGENTS.md": "Instructions\n",
      [`${directory}/package.json`]: JSON.stringify({
        name,
        type: "module",
        exports: {
          "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
          "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
          ...exports,
        },
      }),
      [`${directory}/agents.js`]: payload,
      [`${directory}/metalbrain/rules/subject.md`]: body,
      [`${directory}/metalbrain/skills/guide.md`]: body,
    }),
  );
}

async function sync(root: string) {
  const loaded = await loadConfig(root, { reporter: createTestReporter() });

  const failures = await runSync(loaded, { names: ["agents"] });

  await settleChanges(loaded, { check: false, failures });
}

function unlist(project: ReturnType<typeof createProject>) {
  project.write(".config/engrenage.ts", config(""));

  const {
    status,
    output,
  } = runExecutable(project.root, ["engrenage", "sync", "agents"]);

  expect(status, output).toBe(0);
}

describe("listed packages", () => {
  test("lists the installed package a map names, taking what it states", async () => {
    const project = createProject({
      extensions: `{ "${name}": { "agents.instructions": { "skill/guide": false } } }`,
    });

    const { registry } = (await loadConfig(project.root)).context;

    const names = map(
      filter(registry.registered("agents.instructions"), ({ extension }) => {
        return extension.name === name;
      }),
      ({ entry }) => entry.name,
    );

    expect(names).toEqual(["subject", "guide-agent"]);
  });

  test(
    "installs what a listed package states and removes it once unlisted",
    { timeout: measuredTimeout({ secondsAlone: 8.6 }) },
    async () => {
      const project = createProject();

      for (const added of [
        ["rules", "add", "subject"],
        ["skills", "add", "guide"],
      ]) {
        const {
          status,
          output,
        } = runExecutable(project.root, ["metalbrain", "agents", ...added]);

        expect(status, output).toBe(0);
      }

      await sync(project.root);

      const installed = [
        ".claude/rules/subject.md",
        ".claude/skills/guide/SKILL.md",
        ".claude/agents/guide-agent.md",
      ];

      for (const file of installed) {
        expect(project.read(file)).toContain("Know the subject.");
      }

      unlist(project);

      expect(
        filter(installed, (file) => existsSync(project.resolve(file))),
      ).toEqual([]);
    },
  );

  test(
    "keeps the rules a listed package's generator wrote once it is too new to read, still updating its instructions",
    { timeout: measuredTimeout({ secondsAlone: 4.7 }) },
    () => {
      function renderRules(version: string) {
        return `export default { version: "${version}", entries: [{ name: "subjects", load: async () => [{ name: "subjects/one", text: "One." }] }] };`;
      }

      const project = createProject({
        exports: { "./agents": "./agents.js", "./agents/rules": "./rules.js" },
      });

      project.write(`${directory}/rules.js`, renderRules("1.0"));

      const laterText = body.replace("Know", "Later, know");

      const generated = ".claude/rules/subjects/one.md";

      const rule = ".claude/rules/subject.md";

      const reference = `<!-- @reference ${name}/metalbrain/rules/subject.md -->`;

      project.write(rule, `${reference}\n<!-- @end -->\n`);

      function syncAll() {
        const { status, output } = runExecutable(project.root, [
          "engrenage",
          "sync",
          "agents",
          "blocks",
        ]);

        expect(status, output).toBe(0);

        return output;
      }

      syncAll();

      expect(project.read(rule)).toContain("Know the subject.");

      project.write("AGENTS.md", `${reference}\nFormer text.\n<!-- @end -->\n`);

      project.write(`${directory}/rules.js`, renderRules("9.0"));

      project.write(`${directory}/metalbrain/rules/subject.md`, laterText);

      expect(syncAll()).toContain(metalbrain.name);

      expect(project.read(generated)).toContain("One.");

      for (const file of [rule, "AGENTS.md"]) {
        expect(project.read(file)).toContain("Later, know the subject.");
      }
    },
  );

  test.each([
    ["every instruction", `{ version: "9.0", entries: ${entries} }`],
    [
      "one instruction",
      `{ version: "2.99", entries: [
        { kind: "later", name: "subject", category: "fixture" },
        { kind: "skill", name: "guide", category: "fixture", title: "Subject", description: "The subject.", body: { text: "skills/guide" } },
        { kind: "agent", name: "guide-agent", category: "fixture", title: "Guide", description: "Guides.", body: { text: "skills/guide" } },
      ] }`,
    ],
  ])(
    "commands go on without %s too new to read, keeping what is installed",
    { timeout: measuredTimeout({ secondsAlone: 12 }) },
    (_, later) => {
      const project = createProject();

      function run(...args: Parameters<typeof runExecutable>[1]) {
        const { status, output } = runExecutable(project.root, args);

        expect(status, output).toBe(0);

        return output;
      }

      run("metalbrain", "agents", "rules", "add", "subject");
      run("metalbrain", "agents", "skills", "add", "guide");
      run("engrenage", "sync", "agents");

      const files = [
        ".claude/rules/subject.md",
        ".claude/skills/guide/SKILL.md",
        ".claude/agents/guide-agent.md",
      ];

      const installed = map(files, project.read);

      expect(installed[0]).toContain("Know the subject.");

      project.write(
        `${directory}/agents.js`,
        `export default { instructions: ${later} };`,
      );

      const output = run("engrenage", "sync", "agents");

      expect(output).toContain(name);
      expect(output).toContain(`Update ${metalbrain.name}`);

      run("metalbrain", "sync");
      run("metalbrain", "backlog", "list");

      expect(map(files, project.read)).toEqual(installed);
    },
  );

  test("sync refuses instructions an inline extension states", async () => {
    const project = createProject({
      extensions: `{ name: "subject", root: new URL("../${directory}/", import.meta.url), contributes: { "agents.instructions": ${instructions} } }`,
    });

    await expect(sync(project.root)).rejects.toThrow(
      'states the extension "subject" inline with agent instructions',
    );
  });

  test("takes the definitions a package states", async () => {
    const contributed = {
      version: "2.0",
      entries: [
        defineInstruction({
          kind: "rule",
          name: "subject",
          category: "fixture",
          title: "Subject",
          description: "The subject.",
          paths: ["subject/**"],
          body: { text: "rules/subject" },
        }),
      ],
    } satisfies NonNullable<Extension["contributes"]>["agents.instructions"];

    const project = createProject({
      payload: `export default { instructions: ${JSON.stringify(contributed)} };`,
    });

    const { registry } = (await loadConfig(project.root)).context;

    expect(
      map(
        filter(registry.registered("agents.instructions"), ({ extension }) => {
          return extension.name === name;
        }),
        ({ entry }) => entry,
      ),
    ).toEqual(contributed.entries);
  });

  test("a contribution newer than the installed metalbrain names it as the owner to update", async () => {
    const project = createProject({
      payload: `export default { instructions: { version: "2.99", entries: [
        { kind: "rule", name: "subject", category: "fixture", title: "Subject", description: "The subject.", body: { text: "rules/subject" }, later: true },
      ] } };`,
    });

    const config = await loadConfig(project.root);

    expect(config.context.findings()).toContainEqual(
      expect.objectContaining({
        place: "agents.instructions",
        contributor: { name, version: "0.0.0" },
        owner: { name: metalbrain.name, version: metalbrain.version },
        update: metalbrain.name,
      }),
    );
  });

  test("without metalbrain, refuses a package stating nothing else engrenage reads, naming metalbrain", async () => {
    const files = {
      "package.json": '{"type":"module"}',
      ".config/engrenage.ts": `export default { extensions: ["${name}"] };`,
      [`${directory}/agents.js`]: "export default {};",
    };

    function createUnhosted(exports: Record<string, string>) {
      return createTemporaryProject({
        ...files,
        [`${directory}/package.json`]: JSON.stringify({
          name,
          type: "module",
          exports,
        }),
      });
    }

    const refused = createUnhosted({ "./agents": "./agents.js" });

    await expect(loadConfig(refused.root)).rejects.toThrow(
      '@auaust/metalbrain is not installed, and agent instructions need it: install it, or remove "@fixtures/subject" from `extensions`',
    );

    const read = createUnhosted({ "./eslint": "./agents.js" });

    await expect(loadConfig(read.root)).resolves.toBeDefined();
  });

  test("without metalbrain, refuses instructions an extension states as a bare list, naming it as the one to update", async () => {
    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/engrenage.ts": `export default { extensions: [{ name: "own", contributes: { "agents.instructions": ${entries} } }] };`,
    });

    await expect(loadConfig(project.root)).rejects.toThrow(
      /own contributes to `agents\.instructions`[\s\S]*refused[\s\S]*Update own\./,
    );
  });

  test.each([
    [
      "an entry holding a function",
      {
        payload: `export default { instructions: { version: "2.0", entries: [{ kind: "rule", name: "subject", category: "fixture", title: "Subject", description: "The subject.", body: { text: "rules/subject" }, when: () => true }] } };`,
      },
      /"@fixtures\/subject"[\s\S]*holds "entries\.0\.when", which is not plain data/,
    ],
    [
      "an entry its slot refuses",
      {
        payload: `export default { instructions: { version: "2.0", entries: [{ kind: "rules", name: "subject", category: "fixture", title: "Subject", description: "The subject.", body: { text: "rules/subject" } }] } };`,
      },
      /@fixtures\/subject \S+ contributes to `agents\.instructions` [\s\S]*entry 1 is refused, `kind`/,
    ],
    [
      "a payload without instructions",
      {
        payload: "export default {};",
      },
      /"@fixtures\/subject"[\s\S]*holds none of: instructions/,
    ],
    [
      "a package without the path",
      {
        exports: {},
      },
      /^(?![\s\S]*metalbrain)[\s\S]*"@fixtures\/subject"[\s\S]*exports none of the paths extensions read.*\.\/agents/,
    ],
    [
      "a payload file the package lacks",
      {
        exports: { "./agents": "./missing.js" },
      },
      /maps them to missing files: .*\.\/agents/,
    ],
    [
      "a package not installed",
      {
        extensions: '"@fixtures/absent"',
      },
      /"@fixtures\/absent".* is not installed/,
    ],
    [
      "a choice naming neither an extension nor an installed package",
      {
        extensions: '{ "tools/eslnt": false }',
      },
      /extensions\[0\]\["tools\/eslnt"\] in .* names neither a registered extension nor an installed package; registered extensions: .*tools\/eslint/,
    ],
    [
      "a package listed beside an extension of its name",
      {
        extensions: `"${name}", { name: "${name}" }`,
      },
      /Extension "@fixtures\/subject" is registered twice/,
    ],
    [
      "a path in place of a package name",
      {
        extensions: '"./subject"',
      },
      /Expected an npm package name/,
    ],
  ])("fails loading on %s", async (_, options, message) => {
    const project = createProject(options);

    await expect(loadConfig(project.root)).rejects.toThrow(message);
  });
});
