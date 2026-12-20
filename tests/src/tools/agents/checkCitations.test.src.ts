import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const skillFile = ".claude/skills/guide/SKILL.md";

const supportingFile = ".claude/skills/guide/steps.md";

const instructions = {
  "AGENTS.md": [
    "# AGENTS.md",
    "",
    "## Writing",
    "",
    "### Stop records",
    "",
    "- **Briefs.** Short.",
    "",
  ].join("\n"),
  ".claude/rules/issue-drafts.md": [
    "# Issue drafts",
    "",
    "## Bodies",
    "",
    "- **Owners.** One.",
    "",
    "## Filing",
    "",
  ].join("\n"),
  [skillFile]: [
    "---",
    "name: guide",
    "description: Guide.",
    "---",
    "",
    "# Guide",
    "",
    "## Starting",
    "",
    "## Starting over",
    "",
    "- **Holding work.** Wait.",
    "",
  ].join("\n"),
  [supportingFile]: "# Steps\n\n## Review\n",
};

async function check(files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "project",
      type: "module",
      repository: "github:acme/consumer",
    }),
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "src/index.ts": "",
    ...instructions,
    ...files,
  });

  const loaded = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  const [failure] = await runSync(loaded, { names: ["citations"] });

  if (failure !== undefined) {
    throw failure.error;
  }
}

function cite(text: string, file: string = supportingFile) {
  return check({ [file]: `# Citing\n\n## Review\n\n${text}\n` });
}

describe("checkCitations", () => {
  test.each([
    ["a section followed by prose", "On the branch §Starting set, go."],
    ["the longest section name", "By §Starting over › Holding work, wait."],
    ["its own section", "As §Review's end says."],
    ["a named skill", "The guide skill's §Starting, or guide §Starting."],
    ["a rule, wrapped", "By the issue-drafts\nrule › Bodies › Owners."],
    ["sibling sections", "`SKILL.md` › Starting and › Holding work."],
    ["an AGENTS.md section", "Unless Writing › Stop records applies."],
    ["an AGENTS.md list lead", "By `AGENTS.md` › Briefs."],
    [
      "names in code",
      "`guide §…` names them, `a › b` nothing.\n\n```\n§Gone\n```",
    ],
    ["no instruction", "The same rule, RFC 9110 §15, your skill."],
  ])("accepts %s", async (_, text) => {
    await expect(cite(text)).resolves.toBeUndefined();
  });

  test.each([
    [
      "a missing section",
      "By §Gone now.",
      `no such section in ${supportingFile} or ${skillFile}`,
    ],
    [
      "a section outside the one before it",
      "By the issue-drafts rule › Filing › Owners.",
      'no such section in "Filing" in .claude/rules/issue-drafts.md',
    ],
    [
      "a name cut inside a word",
      "By `SKILL.md` › Startings.",
      `no such section in ${skillFile}`,
    ],
    ["a missing rule", "By the gone rule › Bodies.", 'no rule "gone"'],
    [
      "a missing hyphenated rule",
      "By the gone-for-good rule.",
      'no rule "gone-for-good"',
    ],
    ["a missing skill", "Under the guide and gone skills.", 'no skill "gone"'],
    ["a missing sibling file", "Read `gone.md`.", "no file gone.md"],
    [
      "a missing instruction path",
      "Read `.claude/rules/gone.md`.",
      "no file .claude/rules/gone.md",
    ],
    [
      "an unnamed target",
      "Weighed by Gone › Cost.",
      "no file, rule, skill or AGENTS.md section named before ›",
    ],
  ])("fails on %s, naming its site and target", async (_, text, problem) => {
    const result = cite(text);

    await expect(result).rejects.toThrow(`${supportingFile}:5: "`);

    await expect(result).rejects.toThrow(problem);
  });

  test("checks a fragment the project holds, and none a dependency ships", async () => {
    const block = "<!-- @reference @fixtures/shared/rule.md -->\n\nBy §Gone.\n\n<!-- @end -->\n";

    const dependency = {
      "node_modules/@fixtures/shared/package.json": JSON.stringify({
        name: "@fixtures/shared",
        exports: { "./*.md": "./*.md" },
      }),
      "node_modules/@fixtures/shared/rule.md": "By §Gone.\n",
      ".claude/rules/shared.md": block,
    };

    await expect(check(dependency)).resolves.toBeUndefined();

    await expect(
      check({
        ...dependency,
        ".claude/rules/shared.md": `${block}\nBy §Own.\n`,
      }),
    ).rejects.toThrow(".claude/rules/shared.md:7:");

    await expect(
      check({
        "notes.md": "By §Gone.\n",
        ".claude/rules/own.md": "<!-- @reference ../../notes.md -->\n\nBy §Gone.\n\n<!-- @end -->\n",
      }),
    ).rejects.toThrow(".claude/rules/own.md:3:");
  });
});
