import { join } from "node:path";

import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { resolveAgentReference } from "@auaust/engrenage/future/metalbrain/instructions";
import { syncAgents } from "@auaust/engrenage/metalbrain";

import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";

const root = getFixture("agents");

const from = join(root, "INSTRUCTIONS.md");

async function resolveSections({
  resolve,
  context,
}: Awaited<ReturnType<typeof loadConfig>>) {
  return { resolve: context.path, agents: await resolve("agents") };
}

describe("syncAgents", () => {
  test("resolves snippets, references relative to the file and package specifiers", async () => {
    const config = await loadConfig(root);

    const references = await resolveSections(config);

    expect(await resolveAgentReference(references, "shared.md", from)).toBe(
      join(root, ".agents/snippets/shared.md"),
    );

    expect(await resolveAgentReference(references, "./AGENTS.md", from)).toBe(
      join(root, "AGENTS.md"),
    );

    expect(
      await resolveAgentReference(
        references,
        "@auaust/engrenage/metalbrain/sections/precedence.md",
        import.meta.filename,
      ),
    ).toMatch(/\/data\/metalbrain\/sections\/precedence\.md$/);
  });

  test("resolves package fragments exported only under the import condition", async () => {
    const references = await resolveSections(await loadConfig(root));

    const project = createTemporaryProject({
      "AGENTS.md": "",
      "node_modules/fragments/package.json": JSON.stringify({
        name: "fragments",
        type: "module",
        exports: {
          "./*.md": { import: "./*.md" },
        },
      }),
      "node_modules/fragments/shared.md": "",
    });

    expect(
      await resolveAgentReference(
        references,
        "fragments/shared.md",
        project.resolve("AGENTS.md"),
      ),
    ).toBe(project.resolve("node_modules/fragments/shared.md"));
  });

  test("names the reference and the file when nothing matches", async () => {
    const references = await resolveSections(await loadConfig(root));

    await expect(
      resolveAgentReference(references, "missing.md", from),
    ).rejects.toThrow(`Cannot resolve reference "missing.md" in ${from}`);
  });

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

    async function load(files: Record<string, string>, planning = true) {
      const project = createTemporaryProject({
        "package.json": '{"type":"module","repository":"github:acme/consumer"}',
        "engrenage.config.ts": `export default { agents: { preferred: ["claude"], instructionFiles: [] }, github: { planning: ${planning} } };`,
        ...files,
      });

      return loadConfig(project.root, { reporter: createTestReporter() });
    }

    test("updates a generated description and reports it as outdated", async () => {
      const config = await load(
        { ".claude/skills/analysis/SKILL.md": staleAnalysis },
        false,
      );

      await syncAgents(config);

      expect(config.context.filesystem.changes()).toContainEqual({
        file: ".claude/skills/analysis/SKILL.md",
        status: "synced",
      });

      expect(
        await config.context.filesystem.read(
          ".claude/skills/analysis/SKILL.md",
        ),
      ).not.toContain("Stale description");
    });

    test("keeps a preserved key and still updates the others", async () => {
      const config = await load({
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

      await syncAgents(config);

      const content = await config.context.filesystem.read(
        ".claude/agents/worker.md",
      );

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
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] }, github: { planning: true } };',
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await syncAgents(config);

    expect(
      await config.context.filesystem.exists(".claude/rules/github.md"),
    ).toBe(false);
  });

  test("removes the rules and agents of an extension turned off, keeping project lines", async () => {
    const rules = "@auaust/engrenage/metalbrain/rules";

    const project = createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] }, github: { planning: false } };',
      ".claude/rules/github.md": `<!-- @reference ${rules}/github.md -->\n<!-- @end -->\n`,
      ".claude/rules/issue-drafts.md": `<!-- @reference ${rules}/issue-drafts.md -->\n<!-- @end -->\n\nProject line\n`,
      ".claude/agents/planner.md": "<!-- @reference @auaust/engrenage/metalbrain/skills/planning.md -->\n<!-- @end -->\n",
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const { filesystem } = config.context;

    await syncAgents(config);

    expect(await filesystem.exists(".claude/rules/github.md")).toBe(false);

    expect(await filesystem.exists(".claude/agents/planner.md")).toBe(false);

    expect(await filesystem.read(".claude/rules/issue-drafts.md")).toBe(
      "Project line\n",
    );
  });

  test("removes the block of an extension turned off between project lines, leaving one blank line", async () => {
    const rules = "@auaust/engrenage/metalbrain/rules";

    const project = createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] }, github: { planning: false } };',
      ".claude/rules/issue-drafts.md": `Intro\n\n<!-- @reference ${rules}/issue-drafts.md -->\n<!-- @end -->\n\nProject line\n`,
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await syncAgents(config);

    expect(
      await config.context.filesystem.read(".claude/rules/issue-drafts.md"),
    ).toBe("Intro\n\nProject line\n");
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
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"], attribution: false }, github: { planning: false } };',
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

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await syncAgents(config);

    for (const file of Object.keys(files)) {
      expect(await config.context.filesystem.read(file), file).toBe(
        "Project line\n",
      );
    }
  });

  test("moves the generated files of a skill to the directories named after it", async () => {
    const reference = "@auaust/engrenage/metalbrain/skills/planning.md";

    const project = createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] }, github: { planning: true } };',
      ".claude/skills/plans/SKILL.md": `<!-- @reference ${reference} -->\n<!-- @end -->\n`,
      ".claude/agents/plans.md": `<!-- @reference ${reference} -->\n<!-- @end -->\n`,
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const { filesystem } = config.context;

    await syncAgents(config);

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
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      ".claude/skills/retired/SKILL.md": `<!-- @reference ${retired} -->\n<!-- @end -->\n`,
      ".claude/skills/retired/notes.md": "Project notes\n",
      ".claude/agents/retiree.md": `<!-- @reference ${retired} -->\n<!-- @end -->\n`,
      ".claude/skills/scratchpad/SKILL.md": "User owned skill\n",
      ".claude/agents/mine.md": "User owned agent\n",
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const { filesystem } = config.context;

    await syncAgents(config);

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
