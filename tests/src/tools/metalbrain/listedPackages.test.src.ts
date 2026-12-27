import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { loadInstructionInputs } from "@auaust/metalbrain/commands";
import {
  addAgentRules,
  defineInstruction,
} from "@auaust/metalbrain/instructions";
import metalbrain from "@auaust/metalbrain/package.json" with { type: "json" };
import { addAgentSkills } from "@auaust/metalbrain/runtimes";
import { filter, map } from "@auaust/toolkit/array";

import { loadConfig, type Extension } from "#project/config";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";

const name = "@fixtures/subject";

const directory = `node_modules/${name}`;

const instructions = `[
  { kind: "rule", name: "subject", category: "fixture", paths: ["subject/**"] },
  { kind: "skill", name: "guide", category: "fixture" },
  { kind: "agent", name: "guide-agent", category: "fixture", description: "Guides.", body: "skills/guide" },
]`;

const body = "---\ntitle: Subject\ndescription: The subject.\n---\n\nKnow the subject.\n";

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
    { timeout: measuredTimeout({ secondsAlone: 3.1 }) },
    async () => {
      const project = createProject();

      const loaded = await loadConfig(project.root, {
        reporter: createTestReporter(),
      });

      const inputs = await loadInstructionInputs(
        await loadProjectSource(loaded),
      );

      await addAgentRules(inputs, ["subject"]);

      await addAgentSkills(inputs, ["guide"]);

      await settleChanges(loaded, { check: false, failures: [] });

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
      payload: `export default { instructions: { version: "2.1", entries: [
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

  test.each([
    [
      "an entry holding a function",
      {
        payload: `export default { instructions: [{ kind: "rule", name: "subject", category: "fixture", when: () => true }] };`,
      },
      /"@fixtures\/subject"[\s\S]*holds "0\.when", which is not plain data/,
    ],
    [
      "an entry its slot refuses",
      {
        payload: `export default { instructions: [{ kind: "rules", name: "subject", category: "fixture" }] };`,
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
      "a choice naming the compass directive",
      {
        extensions: '{ "@auaust/metalbrain": { "agents.fillers": { compass: false } } }',
      },
      /extensions\[0\]\["@auaust\/metalbrain"\] names the slot "agents\.fillers" for "compass"/,
    ],
    [
      "a choice naming the planning sheet directive",
      {
        extensions: '{ "*": { "agents.fillers": { "planning-sheet": false } } }',
      },
      /names "planning-sheet": no entry has that name/,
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
