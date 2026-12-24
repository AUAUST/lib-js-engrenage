import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createInstructionProject } from "#tests/helpers/createInstructionProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { fillReferenceBlock } from "#tools/metalbrain/operations/fillReferenceBlock.ts";
import { syncAgentFiles } from "#tools/metalbrain/setup/syncAgentFiles.ts";

type Project = ReturnType<typeof createInstructionProject>;

const guide = "---\ntitle: Guide\ndescription: A guide.\n---\n\n# Guide\n";

const guideSkill = { kind: "skill", name: "guide" };

function agent(name: string, body?: string) {
  return {
    kind: "agent",
    name,
    description: `The ${name}.`,
    ...(body !== undefined && { body }),
  };
}

function block(reference: string, body: string) {
  return `<!-- @reference @fixtures/instructions/metalbrain/${reference}.md -->\n\n${body}\n\n<!-- @end -->\n`;
}

async function sync(project: Project) {
  const config = await loadConfig(project.root);

  await syncAgentFiles(config);

  await config.context.filesystem.flush();
}

async function addGuide(project: Project) {
  const config = await loadConfig(project.root);

  await addAgentSkills(
    await loadInstructionInputs(createProjectSource(config)),
    ["guide"],
  );

  await config.context.filesystem.flush();
}

describe("agent entries", () => {
  test("sync writes each agent without a skill, two sharing one body, and rewrites none", async () => {
    const project = createInstructionProject({
      instructions: [agent("helper"), agent("aide", "agents/helper")],
      bodies: { "agents/helper": "# Helper\n" },
    });

    await sync(project);

    const files = [".claude/agents/helper.md", ".claude/agents/aide.md"];

    const written = files.map((file) => project.read(file));

    expect(written[0]).toContain("name: helper\ndescription: The helper.\n");
    expect(written[1]).toContain("name: aide\ndescription: The aide.\n");

    for (const content of written) {
      expect(content).toContain(block("agents/helper", "# Helper"));
    }

    expect(
      await fillReferenceBlock({
        args: ["@fixtures/instructions/metalbrain/agents/helper.md"],
        file: ".claude/agents/aide.md",
        config: await loadConfig(project.root),
      }),
    ).toContain("# Helper");

    await sync(project);

    expect(files.map((file) => project.read(file))).toEqual(written);
  });

  test("agents sharing a skill's body install with the skill, never by sync alone", async () => {
    const project = createInstructionProject({
      instructions: [
        guideSkill,
        agent("guider", "skills/guide"),
        agent("tutor", "skills/guide"),
      ],
      bodies: { "skills/guide": guide },
    });

    await sync(project);

    expect(existsSync(project.resolve(".claude/agents"))).toBe(false);

    await addGuide(project);

    for (const name of ["guider", "tutor"]) {
      expect(project.read(`.claude/agents/${name}.md`)).toContain(
        block("skills/guide", "# Guide"),
      );
    }
  });

  test("sync leaves handwritten agents and skills as they are, at a contributed agent's path too", async () => {
    const files = {
      ".claude/agents/legal.md": "---\nname: legal\nextra: kept\n---\n\nMine.\n",
      ".claude/agents/helper.md": "---\nname: mine\n---\n\nMine too.\n",
      ".claude/skills/legal/SKILL.md": "---\nname: legal\n---\n\nMine.\n",
    };

    const project = createInstructionProject({
      instructions: [agent("helper")],
      bodies: { "agents/helper": "# Helper\n" },
      files,
    });

    await sync(project);

    for (const [file, content] of Object.entries(files)) {
      expect(project.read(file)).toBe(content);
    }
  });

  test("a renamed agent's file moves to its new name", async () => {
    const project = createInstructionProject({
      instructions: [agent("helper")],
      bodies: {
        "agents/helper": "# Helper\n",
      },
      files: {
        ".claude/agents/former.md": `---\nname: former\nextra: kept\n---\n\n${block("agents/helper", "# Helper")}`,
      },
    });

    await sync(project);

    expect(existsSync(project.resolve(".claude/agents/former.md"))).toBe(false);

    const moved = project.read(".claude/agents/helper.md");

    expect(moved).toContain("name: helper");
    expect(moved).toContain("extra: kept");
  });

  test("a contributed runtime writes its own agent frontmatter", async () => {
    const project = createInstructionProject({
      preferred: "fixture",
      contributes: `"agents.runtimes": [{ name: "fixture", agents: ".fixture/agents", frontmatter: { load: async () => ({ skill: ({ name }) => ({ keys: ["name"], values: { name } }), agent: ({ name }) => ({ keys: ["id"], values: { id: name } }) }) } }]`,
      instructions: [agent("helper")],
      bodies: { "agents/helper": "# Helper\n" },
    });

    await sync(project);

    expect(project.read(".fixture/agents/helper.md")).toBe(
      `---\nid: helper\n---\n\n${block("agents/helper", "# Helper")}`,
    );
  });
});
