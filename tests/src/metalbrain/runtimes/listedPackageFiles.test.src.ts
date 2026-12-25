import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { entries, keys } from "@auaust/toolkit/object";

import { loadInstructionInputs, writeAgentFiles } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const name = "@fixtures/subject";

const directory = `node_modules/${name}`;

const body = "---\ntitle: Subject\ndescription: The subject.\n---\n\nKnow the subject.\n";

const instructions = [
  {
    kind: "rule",
    name: "subject",
    category: "fixture",
    paths: ["subject/**"],
  },
  {
    kind: "skill",
    name: "guide",
    category: "fixture",
  },
  {
    kind: "agent",
    name: "guide-agent",
    category: "fixture",
    description: "Guides.",
    body: "skills/guide",
  },
  {
    kind: "agent",
    name: "helper",
    category: "fixture",
    description: "Helps.",
  },
];

const helperOff = {
  [name]: {
    "agents.instructions": { "agent/helper": false },
  },
};

/**
 * A project whose own config states `extensions`, the package installed.
 */
function createProject(extensions: unknown) {
  return createTemporaryProject({
    ".config/metalbrain.mjs": `export default { preferred: ["claude"], extensions: ${JSON.stringify(extensions)} };`,
    "AGENTS.md": "Instructions\n",
    [`${directory}/package.json`]: JSON.stringify({
      name,
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/agents/*.md": "./metalbrain/agents/*.md",
        "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
      },
    }),
    [`${directory}/agents.js`]: `export default ${JSON.stringify({ instructions })};`,
    [`${directory}/metalbrain/agents/helper.md`]: "Know the subject.\n",
    [`${directory}/metalbrain/rules/subject.md`]: body,
    [`${directory}/metalbrain/skills/guide.md`]: body,
    [`${directory}/metalbrain/skills/guide/steps.md`]: "Take the steps.\n",
  });
}

function block(reference: string): string {
  return `<!-- @reference ${reference} -->\n\nKnow the subject.\n\n`;
}

const end = "<!-- @end -->\n";

const section = `${name}/metalbrain/sections/subject.md`;

async function sync(root: string) {
  const source = await loadOwnSource(root);

  await writeAgentFiles(source, { parts: ["instructions"] });

  await source.filesystem.flush();
}

describe("the files of a listed package", () => {
  test("removes only its blocks from files holding project text once unlisted", async () => {
    const project = createProject([]);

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

    await sync(project.root);

    for (const { file, after } of files) {
      expect(project.read(file)).toBe(after);
    }
  });

  test("removes a skill it dropped and an agent turned off while listed, keeping the rest", async () => {
    const project = createProject(helperOff);

    const source = await loadOwnSource(project.root);

    await addAgentSkills(await loadInstructionInputs(source), ["guide"]);

    await source.filesystem.flush();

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
    const content = `${block(section)}${end}`;

    const listed = createProject([name]);
    const unlisted = createProject([]);

    for (const project of [listed, unlisted]) {
      project.write("AGENTS.md", content);

      await sync(project.root);
    }

    expect(listed.read("AGENTS.md")).toBe(content);
    expect(unlisted.read("AGENTS.md")).toBe("");
  });
});
