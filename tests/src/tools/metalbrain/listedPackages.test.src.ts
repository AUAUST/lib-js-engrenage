import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { addAgentRules } from "#metalbrain/instructions";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { loadConfig } from "#project/config";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";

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

async function sync(root: string) {
  const loaded = await loadConfig(root, { reporter: createTestReporter() });

  const failures = await runSync(loaded, { names: ["agents"] });

  await settleChanges(loaded, { check: false, failures });
}

describe("listed packages", () => {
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

      const inputs = await loadAgentInputs(loaded);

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

      project.write(".config/engrenage.ts", config(""));

      loadConfig.refresh(project.root);

      await sync(project.root);

      expect(
        installed.filter((file) => existsSync(project.resolve(file))),
      ).toEqual([]);
    },
  );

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
      /"@fixtures\/subject"[\s\S]*exports none of the paths extensions read.*: \.\/agents/,
    ],
    [
      "a payload file the package lacks",
      {
        exports: { "./agents": "./missing.js" },
      },
      /maps them to missing files: \.\/agents/,
    ],
    [
      "a package not installed",
      {
        extensions: '"@fixtures/absent"',
      },
      /"@fixtures\/absent".* is not installed/,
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
