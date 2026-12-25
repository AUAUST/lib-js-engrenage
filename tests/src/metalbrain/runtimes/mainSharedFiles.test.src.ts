import { describe, expect, test } from "vitest";

import { checkAgentFiles, writeAgentFiles } from "#metalbrain/commands";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const metalbrain = "@auaust/engrenage/metalbrain";

const requestAnalysis = ".claude/shared/request-analysis.md";

const analysisSkill = ".claude/skills/analysis/SKILL.md";

async function sync(files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
    "AGENTS.md": `# AGENTS.md\n\n<!-- @reference ${metalbrain}/sections/analysis.md -->\n<!-- @end -->\n`,
    ...files,
  });

  linkPackage(
    "@auaust/engrenage",
    project.resolve("node_modules/@auaust/engrenage"),
  );

  const source = await loadOwnSource(project.root);

  await writeAgentFiles(source, { parts: ["instructions", "references"] });

  expect(
    await checkAgentFiles(source, { checks: ["fragment-files"], reports: [] }),
  ).toEqual([]);

  return source.filesystem;
}

describe("main session shared files", () => {
  test("installs request analysis beside the analysis skill's own copy, both named in AGENTS.md", async () => {
    const filesystem = await sync({
      [analysisSkill]: `<!-- @reference ${metalbrain}/skills/analysis.md -->\n<!-- @end -->\n`,
      ".claude/rules/issues.md": "",
      ".claude/rules/structure.md": "",
    });

    expect(await filesystem.read(requestAnalysis)).toContain(
      `<!-- @reference ${metalbrain}/shared/request-analysis.md -->\n\n# Request analysis`,
    );

    expect(
      await filesystem.exists(".claude/skills/analysis/request-analysis.md"),
    ).toBe(true);

    const agents = await filesystem.read("AGENTS.md");

    expect(agents).toContain(`follow \`${requestAnalysis}\``);

    expect(agents).toContain("`.claude/skills/analysis/analysis.md`");
  });

  test("installs request analysis and names it in AGENTS.md without the analysis skill", async () => {
    const filesystem = await sync();

    expect(await filesystem.exists(analysisSkill)).toBe(false);

    expect(await filesystem.read(requestAnalysis)).toContain(
      "# Request analysis",
    );

    const agents = await filesystem.read("AGENTS.md");

    expect(agents).toContain(`follow \`${requestAnalysis}\``);

    expect(agents).not.toContain(".claude/skills/analysis/");
  });
});
