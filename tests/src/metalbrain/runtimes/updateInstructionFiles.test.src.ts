import { describe, expect, test } from "vitest";

import { loadInstructionInputs } from "#metalbrain/commands";
import { updateInstructionFiles } from "#metalbrain/runtimes";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

async function sync(root: string) {
  const source = await loadOwnSource(root);

  await updateInstructionFiles(await loadInstructionInputs(source));

  return source.filesystem;
}

describe("updateInstructionFiles", () => {
  describe("frontmatter", () => {
    const staleAnalysis = [
      "---",
      "name: analysis",
      "description: Stale description.",
      "---",
      "",
      "<!-- @reference @auaust/engrenage/metalbrain/skills/analysis.md -->",
      "",
      "<!-- @end -->",
      "",
    ].join("\n");

    async function syncFiles(files: Record<string, string>, planning = true) {
      const project = createTemporaryProject({
        ".config/metalbrain.mjs": `export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: ${planning} } };`,
        ...files,
      });

      return sync(project.root);
    }

    test("updates a generated description and reports it as outdated", async () => {
      const filesystem = await syncFiles(
        { ".claude/skills/analysis/SKILL.md": staleAnalysis },
        false,
      );

      expect(filesystem.changes()).toContainEqual({
        file: ".claude/skills/analysis/SKILL.md",
        status: "synced",
      });

      expect(
        await filesystem.read(".claude/skills/analysis/SKILL.md"),
      ).not.toContain("Stale description");
    });

    test("keeps a preserved key and still updates the others", async () => {
      const filesystem = await syncFiles({
        ".claude/agents/worker.md": [
          "---",
          "# @preserve description",
          "name: worker",
          "description: Mine.",
          "model: haiku",
          "extra: kept",
          "---",
          "",
          "<!-- @reference @auaust/engrenage/metalbrain/skills/implement.md -->",
          "",
          "<!-- @end -->",
          "",
        ].join("\n"),
      });

      const content = await filesystem.read(".claude/agents/worker.md");

      expect(content).toContain("description: Mine.");
      expect(content).toContain("model: opus");
      expect(content).toContain("extra: kept");
      expect(content).toContain("# @preserve description");
    });
  });
});

describe("fragment fillers", () => {
  test("keeps a deleted extension default rule out", async () => {
    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: true } };',
    });

    const filesystem = await sync(project.root);

    expect(await filesystem.exists(".claude/rules/github.md")).toBe(false);
  });

  test("removes the rules and agents of an extension turned off, keeping project lines", async () => {
    const rules = "@auaust/engrenage/metalbrain/rules";

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: false } };',
      ".claude/rules/github.md": `<!-- @reference ${rules}/github.md -->\n<!-- @end -->\n`,
      ".claude/rules/issue-drafts.md": `<!-- @reference ${rules}/issue-drafts.md -->\n<!-- @end -->\n\nProject line\n`,
      ".claude/agents/planner.md": "<!-- @reference @auaust/engrenage/metalbrain/skills/planning.md -->\n<!-- @end -->\n",
    });

    const filesystem = await sync(project.root);

    expect(await filesystem.exists(".claude/rules/github.md")).toBe(false);

    expect(await filesystem.exists(".claude/agents/planner.md")).toBe(false);

    expect(await filesystem.read(".claude/rules/issue-drafts.md")).toBe(
      "Project line\n",
    );
  });

  test("removes the block of an extension turned off between project lines, leaving one blank line", async () => {
    const rules = "@auaust/engrenage/metalbrain/rules";

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: false } };',
      ".claude/rules/issue-drafts.md": `Intro\n\n<!-- @reference ${rules}/issue-drafts.md -->\n<!-- @end -->\n\nProject line\n`,
    });

    const filesystem = await sync(project.root);

    expect(await filesystem.read(".claude/rules/issue-drafts.md")).toBe(
      "Intro\n\nProject line\n",
    );
  });

  test("keeps project lines around the blocks it removes from skills, agents and attribution rules", async () => {
    const source = "@auaust/engrenage/metalbrain";

    const files = {
      ".claude/rules/attribution.md": "rules/attribution.md",
      ".claude/skills/planning/SKILL.md": "skills/planning.md",
      ".claude/agents/planner.md": "skills/planning.md",
      ".claude/skills/analysis/retired.md": "skills/analysis/retired.md",
      ".claude/agents/former-worker.md": "skills/implement.md",
    };

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], attribution: false, github: { repository: "acme/consumer", planning: false } };',
      ".claude/skills/analysis/SKILL.md": `<!-- @reference ${source}/skills/analysis.md -->\n<!-- @end -->\n`,
      ".claude/agents/worker.md": `<!-- @reference ${source}/skills/implement.md -->\n<!-- @end -->\n`,
      ...Object.fromEntries(
        Object.entries(files).map(([file, reference]) => {
          return [
            file,
            `<!-- @reference ${source}/${reference} -->\n<!-- @end -->\n\nProject line\n`,
          ];
        }),
      ),
    });

    const filesystem = await sync(project.root);

    for (const file of Object.keys(files)) {
      expect(await filesystem.read(file), file).toBe("Project line\n");
    }
  });

  test("moves the generated files of a skill to the directories named after it", async () => {
    const reference = "@auaust/engrenage/metalbrain/skills/planning.md";

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: true } };',
      ".claude/skills/plans/SKILL.md": `<!-- @reference ${reference} -->\n<!-- @end -->\n`,
      ".claude/agents/plans.md": `<!-- @reference ${reference} -->\n<!-- @end -->\n`,
    });

    const filesystem = await sync(project.root);

    await filesystem.flush();

    expect(
      await filesystem.glob([".claude/skills/*/SKILL.md", ".claude/agents/*"]),
    ).toEqual([
      ".claude/agents/planner.md",
      ".claude/skills/planning/SKILL.md",
    ]);
  });

  test("removes the generated files of a skill no longer shipped, leaving the project's own skills", async () => {
    const retired = "@auaust/engrenage/metalbrain/skills/retired.md";

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer" } };',
      ".claude/skills/retired/SKILL.md": `<!-- @reference ${retired} -->\n<!-- @end -->\n`,
      ".claude/skills/retired/notes.md": "Project notes\n",
      ".claude/agents/retiree.md": `<!-- @reference ${retired} -->\n<!-- @end -->\n`,
      ".claude/skills/scratchpad/SKILL.md": "User owned skill\n",
      ".claude/agents/mine.md": "User owned agent\n",
    });

    const filesystem = await sync(project.root);

    await filesystem.flush();

    expect(
      await filesystem.glob([".claude/skills/**/*.*", ".claude/agents/*"]),
    ).toEqual([
      ".claude/agents/mine.md",
      ".claude/skills/retired/notes.md",
      ".claude/skills/scratchpad/SKILL.md",
    ]);
  });
});
