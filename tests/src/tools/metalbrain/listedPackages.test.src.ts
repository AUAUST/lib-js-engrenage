import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { entries, keys } from "@auaust/toolkit/object";

import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentRules } from "#metalbrain/instructions";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { loadConfig } from "#project/config";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

const name = "@fixtures/subject";

const directory = `node_modules/${name}`;

const instructions = `[
  { kind: "rule", name: "subject", category: "fixture", paths: ["subject/**"] },
  { kind: "skill", name: "guide", category: "fixture" },
  { kind: "agent", name: "guide-agent", category: "fixture", description: "Guides.", body: "skills/guide" },
]`;

const extension = `{ name: "subject", root: new URL("../${directory}/", import.meta.url), contributes: { "agents.instructions": ${instructions} } }`;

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
  return createTemporaryProject({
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
  });
}

function block(reference: string): string {
  return `<!-- @reference ${reference} -->\n\nKnow the subject.\n\n`;
}

const end = "<!-- @end -->\n";

const section = `${name}/metalbrain/sections/subject.md`;

async function sync(root: string) {
  const loaded = await loadConfig(root, { reporter: createTestReporter() });

  const failures = await runSync(loaded, { names: ["agents"] });

  await settleChanges(loaded, { check: false, failures });
}

async function unlist(project: ReturnType<typeof createProject>) {
  project.write(".config/engrenage.ts", config(""));

  loadConfig.refresh(project.root);

  await sync(project.root);
}

describe("listed packages", () => {
  test("lists the installed package a map names, taking what it states", async () => {
    const project = createProject({
      extensions: `{ "${name}": { "agents.instructions": { "skill/guide": false } } }`,
    });

    const { registry } = (await loadConfig(project.root)).context;

    const names = registry
      .registered("agents.instructions")
      .filter(({ extension }) => extension.name === name)
      .map(({ entry }) => entry.name);

    expect(names).toEqual(["subject", "guide-agent"]);
  });

  test.each([
    ["package", JSON.stringify(name)],
    ["extension", extension],
  ])(
    "installs what a listed %s states and removes it once unlisted",
    async (_, extensions) => {
      const project = createProject({ extensions });

      const loaded = await loadConfig(project.root, {
        reporter: createTestReporter(),
      });

      const inputs = await loadInstructionInputs(createProjectSource(loaded));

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

      await unlist(project);

      expect(
        installed.filter((file) => existsSync(project.resolve(file))),
      ).toEqual([]);
    },
  );

  test("removes only its blocks from files holding project text once unlisted", async () => {
    const project = createProject();

    const skill = `${name}/metalbrain/skills/guide.md`;
    const shared = `${name}/metalbrain/shared/steps.md`;
    const kept = block("@auaust/engrenage/metalbrain/sections/shell.md");
    const header = "---\nname: guide\ndescription: Ours.\n---\n\n";

    const files = [
      {
        file: ".claude/rules/subject.md",
        before: `Ours.\n\n${block(`${name}/metalbrain/rules/subject.md`)}${block(section)}${end}\nAlso ours.\n`,
        after: "Ours.\n\nAlso ours.\n",
      },
      {
        file: ".claude/skills/guide/SKILL.md",
        before: `${header}${block(skill)}${end}\nOurs.\n`,
        after: `${header}Ours.\n`,
      },
      {
        file: ".claude/skills/guide/steps.md",
        before: `${block(shared)}${end}\nOurs.\n`,
        after: "Ours.\n",
      },
      {
        file: ".claude/agents/guide-agent.md",
        before: `${header}Ours.\n\n${block(skill)}${end}`,
        after: `${header}Ours.\n`,
      },
      {
        file: "AGENTS.md",
        before: `Ours.\n\n${kept}${block(section)}${block(section)}${end}\nAlso ours.\n`,
        after: `Ours.\n\n${kept}${end}\nAlso ours.\n`,
      },
    ];

    for (const { file, before } of files) {
      project.write(file, before);
    }

    await unlist(project);

    for (const { file, after } of files) {
      expect(project.read(file)).toBe(after);
    }
  });

  test("removes a skill it dropped and an agent turned off while listed, keeping the rest", async () => {
    const project = createProject({
      extensions: `{ "${name}": { "agents.instructions": { "agent/helper": false } } }`,
      payload: `export default { instructions: [...${instructions}, { kind: "agent", name: "helper", category: "fixture", description: "Helps." }] };`,
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/agents/*.md": "./metalbrain/agents/*.md",
      },
    });

    const shipped = `${directory}/metalbrain`;

    project.write(`${shipped}/agents/helper.md`, "Know the subject.\n");
    project.write(`${shipped}/skills/guide/steps.md`, "Take the steps.\n");

    const loaded = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await addAgentSkills(
      await loadInstructionInputs(createProjectSource(loaded)),
      ["guide"],
    );

    await settleChanges(loaded, { check: false, failures: [] });

    const skills = `${name}/metalbrain/skills`;
    const header = "---\nname: tour\ndescription: A tour.\n---\n\n";
    const dropped = ".claude/skills/tour/SKILL.md";
    const own = ".claude/skills/ours/SKILL.md";

    const removed = {
      ".claude/skills/former/SKILL.md": `${skills}/former.md`,
      ".claude/skills/tour/steps.md": `${skills}/tour/steps.md`,
      ".claude/agents/helper.md": `${name}/metalbrain/agents/helper.md`,
    };

    for (const [file, reference] of entries(removed)) {
      project.write(file, `${header}${block(reference)}${end}`);
    }

    project.write(
      dropped,
      `${header}${block(`${skills}/tour.md`)}${end}\nOurs.\n`,
    );

    project.write(
      own,
      `Ours.\n\n<!-- @reference ${skills}/guide/steps.md -->\n\nTake the steps.\n\n${end}`,
    );

    const unchanged = [
      ".claude/skills/guide/SKILL.md",
      ".claude/skills/guide/steps.md",
      ".claude/agents/guide-agent.md",
      own,
    ];

    const before = unchanged.map((file) => project.read(file));

    await sync(project.root);

    expect(
      keys(removed).filter((file) => existsSync(project.resolve(file))),
    ).toEqual([]);

    expect(project.read(dropped)).toBe(`${header}Ours.\n`);

    expect(unchanged.map((file) => project.read(file))).toEqual(before);
  });

  test("keeps AGENTS.md and its blocks while listed, and the file alone once unlisted", async () => {
    const project = createProject();

    const content = `${block(section)}${end}`;

    project.write("AGENTS.md", content);

    await sync(project.root);

    expect(project.read("AGENTS.md")).toBe(content);

    await unlist(project);

    expect(project.read("AGENTS.md")).toBe("");
  });

  test.each([
    [
      "an entry holding a function",
      {
        payload: `export default { instructions: [{ kind: "rule", name: "subject", category: "fixture", when: () => true }] };`,
      },
      /"@fixtures\/subject"[\s\S]*"subject" whose "when" is not plain data/,
    ],
    [
      "an entry its slot refuses",
      {
        payload: `export default { instructions: [{ kind: "rules", name: "subject", category: "fixture" }] };`,
      },
      /"subject" from @fixtures\/subject in slot "agents\.instructions"/,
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
      /"@fixtures\/subject"[\s\S]*exports none of the paths extensions read.*\.\/agents/,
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
