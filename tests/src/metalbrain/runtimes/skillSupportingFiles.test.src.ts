import { existsSync, rmSync, writeFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { loadInstructionInputs, writeAgentFiles } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { createReferenceFiller } from "#metalbrain/runtimes/operations/createReferenceFiller.ts";
import { checkInstalledAgents } from "#tests/helpers/checkInstalledAgents.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const reference = "@fixtures/skills/metalbrain/skills/guide/notes.md";

const directory = "node_modules/@fixtures/skills";

const synced = [".claude/skills/guide/notes.md"];

function createProject({
  agent = "",
  body = "Read `notes.md` beside this skill.",
  supporting = "notes.md",
  options = "",
}: {
  agent?: string;
  body?: string;
  supporting?: string;
  options?: string | undefined;
} = {}) {
  return createTemporaryProject({
    ".config/metalbrain.mjs": `export default { preferred: ["claude"], extensions: ["@fixtures/skills"], ${options} };`,
    [`${directory}/agents.js`]: `export default { instructions: [{ kind: "skill", name: "guide", category: "fixture" }${agent}] };`,
    "AGENTS.md": "Instructions\n",
    [`${directory}/package.json`]: JSON.stringify({
      name: "@fixtures/skills",
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
      },
    }),
    [`${directory}/metalbrain/skills/guide.md`]: [
      "---",
      "title: Guide",
      "description: A skill with a supporting file.",
      "---",
      "",
      "# Guide",
      "",
      body,
      "",
    ].join("\n"),
    [`${directory}/metalbrain/skills/guide/${supporting}`]: "# Notes\n\nRead on demand.\n",
  });
}

async function install(project: ReturnType<typeof createProject>) {
  const source = await loadOwnSource(project.root);

  await addAgentSkills(await loadInstructionInputs(source), ["guide"]);

  await source.filesystem.flush();

  return source.filesystem;
}

async function sync(project: ReturnType<typeof createProject>) {
  const source = await loadOwnSource(project.root);

  await writeAgentFiles(source, { parts: ["instructions"] });

  await source.filesystem.flush();

  return source;
}

describe("skill supporting files", () => {
  test("syncs beside each runtime's SKILL.md, filled through its reference marker, and checks current", async () => {
    const project = createProject();

    const filesystem = await install(project);

    for (const file of synced) {
      await filesystem.remove(file);
    }

    await filesystem.flush();

    const source = await sync(project);

    for (const file of synced) {
      expect(project.read(file)).toBe(
        `<!-- @reference ${reference} -->\n\n# Notes\n\nRead on demand.\n\n<!-- @end -->\n`,
      );
    }

    const findings = await checkInstalledAgents(source);

    expect(
      findings
        .filter(({ message }) => message.includes("skills/guide/"))
        .map(({ status, message }) => `${status} ${message.split(":")[0]}`),
    ).toEqual([
      "configured .claude/skills/guide/SKILL.md",
      "configured .claude/skills/guide/notes.md",
    ]);
  });

  test("removes the synced copies once their source is gone, keeping the skill", async () => {
    const project = createProject();

    const filesystem = await install(project);

    rmSync(project.resolve(`${directory}/metalbrain/skills/guide/notes.md`));

    await filesystem.write(".claude/skills/guide/other.md", "Project notes\n");

    await sync(project);

    expect(await filesystem.glob(".claude/skills/**/*.*")).toEqual([
      ".claude/skills/guide/SKILL.md",
      ".claude/skills/guide/other.md",
    ]);
  });

  test("lets an agent skill reach its supporting file through its rendered path", async () => {
    const project = createAgentProject("mode.md");

    const filesystem = await install(project);

    expect(await filesystem.exists(".claude/skills/guide/mode.md")).toBe(true);

    const source = await sync(project);

    for (const file of [
      ".claude/agents/guider.md",
      ".claude/skills/guide/SKILL.md",
    ]) {
      expect(project.read(file)).toContain("`.claude/skills/guide/mode.md`");
    }

    const findings = await checkInstalledAgents(source);

    expect(
      findings
        .filter(({ message }) => /guide\/|guider/.test(message))
        .map(({ status, message }) => `${status} ${message.split(":")[0]}`),
    ).toEqual([
      "configured .claude/skills/guide/SKILL.md",
      "configured .claude/skills/guide/mode.md",
      "configured .claude/agents/guider.md",
    ]);
  });

  test("renders a skill file in a snippet overriding the skill", async () => {
    const project = createAgentProject("mode.md", 'snippetsDir: "snippets"');

    const filesystem = await install(project);

    await filesystem.write(
      "snippets/@fixtures/skills/metalbrain/skills/guide.md",
      "# Guide\n\nOverridden:\n\n<!-- @skill-file mode.md -->\n<!-- @end -->\n",
    );

    await filesystem.flush();

    const fill = createReferenceFiller(
      await loadInstructionInputs(await loadOwnSource(project.root)),
    );

    await expect(
      fill(
        ["@fixtures/skills/metalbrain/skills/guide.md"],
        ".claude/skills/guide/SKILL.md",
      ),
    ).resolves.toMatchObject({
      body: expect.stringMatching(
        /Overridden:[^]*`\.claude\/skills\/guide\/mode\.md`/u,
      ),
    });
  });

  test("fails on a skill file naming no supporting file, listing the skill's", async () => {
    const project = createAgentProject("missing.md");

    await expect(sync(project)).rejects.toThrow(
      'Expected one supporting file of skill "guide": mode.md',
    );
  });
});

function createSharedProject({
  guide = "",
  steps = "# Steps\n\nShared.\n",
}: { guide?: string; steps?: string } = {}) {
  function skill(name: string, body: string) {
    return [
      "---",
      `title: ${name}`,
      "description: A skill sharing a file.",
      "---",
      "",
      body,
      "",
    ].join("\n");
  }

  const shared = "Steps:\n\n<!-- @shared-file steps.md -->\n<!-- @end -->";

  return createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], extensions: ["@fixtures/skills"] };',
    [`${directory}/agents.js`]: 'export default { instructions: [{ kind: "skill", name: "guide", category: "fixture" }, { kind: "agent", name: "guider", category: "fixture", body: "skills/guide", description: "Guider" }, { kind: "skill", name: "other", category: "fixture" }] };',
    "AGENTS.md": "Instructions\n",
    [`${directory}/package.json`]: JSON.stringify({
      name: "@fixtures/skills",
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
        "./metalbrain/shared/*.md": "./metalbrain/shared/*.md",
      },
    }),
    [`${directory}/metalbrain/skills/guide.md`]: skill(
      "Guide",
      guide || shared,
    ),
    [`${directory}/metalbrain/skills/other.md`]: skill(
      "Other",
      `${shared}\n\n<!-- @extension absent -->\n<!-- @shared-file gone.md -->\n<!-- @end -->\n<!-- @end -->`,
    ),
    [`${directory}/metalbrain/shared/steps.md`]: steps,
    [`${directory}/metalbrain/shared/unused.md`]: "# Unused\n",
  });
}

describe("shared skill files", () => {
  const sharedReference = "@fixtures/skills/metalbrain/shared/steps.md";

  test("installs a shared file beside each skill referencing it, rendered as its path", async () => {
    const project = createSharedProject();

    const source = await loadOwnSource(project.root);

    await addAgentSkills(await loadInstructionInputs(source), [
      "guide",
      "other",
    ]);

    await source.filesystem.flush();

    for (const name of ["guide", "other"]) {
      expect(project.read(`.claude/skills/${name}/steps.md`)).toBe(
        `<!-- @reference ${sharedReference} -->\n\n# Steps\n\nShared.\n\n<!-- @end -->\n`,
      );

      expect(project.read(`.claude/skills/${name}/SKILL.md`)).toContain(
        `\`.claude/skills/${name}/steps.md\``,
      );
    }

    expect(await source.filesystem.glob(".claude/skills/*/unused.md")).toEqual(
      [],
    );
  });

  test("inlines a shared file's rendered body into the skill and its agent, installing no copy", async () => {
    const project = createSharedProject({
      guide: "Steps:\n\n<!-- @shared-body steps.md -->\n<!-- @end -->",
    });

    const source = await loadOwnSource(project.root);

    await addAgentSkills(await loadInstructionInputs(source), ["guide"]);

    await source.filesystem.flush();

    for (const file of [
      ".claude/skills/guide/SKILL.md",
      ".claude/agents/guider.md",
    ]) {
      expect(project.read(file)).toContain("Steps:\n\n# Steps\n\nShared.\n");
    }

    expect(existsSync(project.resolve(".claude/skills/guide/steps.md"))).toBe(
      false,
    );
  });

  test("fails on a shared file inlining itself, naming the chain", async () => {
    const project = createSharedProject({
      guide: "<!-- @shared-body steps.md -->\n<!-- @end -->",
      steps: "# Steps\n\n<!-- @shared-body steps.md -->\n<!-- @end -->\n",
    });

    await expect(sync(project)).rejects.toThrow(
      "Shared file steps.md inlines itself: steps.md > steps.md",
    );
  });

  test("fails on an unknown shared file and removes a copy once its skill no longer references it", async () => {
    const project = createSharedProject();

    const source = await loadOwnSource(project.root);

    await addAgentSkills(await loadInstructionInputs(source), [
      "guide",
      "other",
    ]);

    await source.filesystem.flush();

    const guide = project.resolve(`${directory}/metalbrain/skills/guide.md`);

    writeFileSync(
      guide,
      project
        .read(`${directory}/metalbrain/skills/guide.md`)
        .replace("steps.md", "missing.md"),
    );

    await expect(sync(project)).rejects.toThrow(
      /Expected one shared file of skill "guide": .*\bsteps\.md\b/,
    );

    writeFileSync(
      guide,
      "---\ntitle: Guide\ndescription: A skill sharing a file.\n---\n\nNo steps.\n",
    );

    await sync(project);

    expect(existsSync(project.resolve(".claude/skills/guide/steps.md"))).toBe(
      false,
    );

    expect(existsSync(project.resolve(".claude/skills/other/steps.md"))).toBe(
      true,
    );
  });
});

function createAgentProject(file: string, options?: string) {
  return createProject({
    options,
    agent: ', { kind: "agent", name: "guider", category: "fixture", body: "skills/guide", description: "Guider" }',
    body: `Read this file first:\n\n<!-- @skill-file ${file} -->\n<!-- @end -->`,
    supporting: "mode.md",
  });
}
