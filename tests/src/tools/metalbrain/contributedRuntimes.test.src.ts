import { expect, test } from "vitest";

import { fromEntries, keys } from "@auaust/toolkit/object";

import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes";
import { loadConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain";
import { syncAgents } from "#tools/metalbrain/integration";

async function load(
  preferred: string,
  contributes: string,
  bodies: Readonly<Record<string, string>> = {},
) {
  const kinds = ["skills", "agents"].filter((kind) => {
    return keys(bodies).some((path) => path.includes(`/${kind}/`));
  });

  const { root } = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": `export default {
      agents: { preferred: ["${preferred}"] },
      extensions: [{ name: "fixture", root: new URL("./shared/", import.meta.url), contributes: { ${contributes} } }],
    };`,
    "AGENTS.md": "Instructions\n",
    "shared/package.json": JSON.stringify({
      name: "@fixtures/shared",
      exports: fromEntries(
        kinds.map((kind) => {
          const pattern = `./metalbrain/${kind}/*.md`;

          return [pattern, pattern] as const;
        }),
      ),
    }),
    ...bodies,
  });

  return loadConfig(root);
}

test("a contributed runtime writes its own agent frontmatter", async () => {
  const config = await load(
    "fixture",
    `"agents.runtimes": [{ name: "fixture", agents: ".fixture/agents", frontmatter: { load: async () => ({ skill: ({ name }) => ({ keys: ["name"], values: { name } }), agent: ({ name }) => ({ keys: ["id"], values: { id: name } }) }) } }],
    "agents.instructions": [{ kind: "agent", name: "helper", category: "fixture", description: "The helper." }]`,
    { "shared/metalbrain/agents/helper.md": "# Helper\n" },
  );

  await syncAgents(config);

  await expect(
    config.context.filesystem.read(".fixture/agents/helper.md"),
  ).resolves.toBe(
    "---\nid: helper\n---\n\n<!-- @reference @fixtures/shared/metalbrain/agents/helper.md -->\n\n# Helper\n\n<!-- @end -->\n",
  );
});

test("a contributed runtime's directories hold the skills installed, with their file paths", async () => {
  const config = await load(
    "fixture",
    `"agents.runtimes": [{ name: "fixture", skills: ".fixture/skills" }],
    "agents.instructions": [{ kind: "skill", name: "guide", category: "fixture" }]`,
    {
      "shared/metalbrain/skills/guide.md": "---\ntitle: Guide\ndescription: A guide.\n---\n\n# Guide\n\n<!-- @skill-file mode.md -->\n<!-- @end -->\n",
      "shared/metalbrain/skills/guide/mode.md": "# Mode\n\nRead on demand.\n",
    },
  );

  await addAgentSkills(
    await loadInstructionInputs(createProjectSource(config)),
    ["guide"],
  );

  await syncAgents(config);

  const { filesystem } = config.context;

  await expect(
    filesystem.read(".fixture/skills/guide/mode.md"),
  ).resolves.toContain("Read on demand.");

  await expect(
    filesystem.read(".fixture/skills/guide/SKILL.md"),
  ).resolves.toContain("`.fixture/skills/guide/mode.md`");
});

test("fails on a contributed filler named after a built-in one, naming its extension", async () => {
  const config = await load(
    "claude",
    '"agents.fillers": [{ name: "skill-file", load: () => Promise.resolve({ default: () => "" }) }]',
  );

  await expect(syncAgents(config)).rejects.toThrow(
    'Agent filler "@skill-file" is built in and cannot be contributed, by fixture',
  );
});
