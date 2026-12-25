import { realpath, rename, symlink } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { describe, expect, test } from "vitest";

import {
  createConfigProvider,
  listFeatures,
  listGeneratedRules,
  loadInstructionInputs,
  loadInstructionRegistry,
} from "#metalbrain/commands";
import { addAgentRules } from "#metalbrain/instructions";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { agentContributions } from "#tools/metalbrain/agents/constants";

const name = "@fixtures/subject";

const directory = `node_modules/${name}`;

const body = "---\ntitle: Subject\ndescription: The subject.\n---\n\nKnow the subject.\n";

const entries = [
  {
    kind: "rule",
    name: "subject",
    category: "fixture",
  },
  {
    kind: "skill",
    name: "guide",
    category: "fixture",
  },
];

function createProject({
  extensions,
  planning = false,
  instructions = entries,
  host = "{}",
}: {
  extensions: unknown;
  planning?: boolean;
  instructions?: unknown;
  host?: string;
}) {
  return createTemporaryProject({
    ".git/HEAD": "",
    "package.json": '{"type":"module"}',
    ".config/metalbrain.mjs": `export default { ...${JSON.stringify({
      preferred: ["claude"],
      github: { repository: "acme/site", planning },
      extensions,
    })}, host: ${host} };\n`,
    ".claude/rules/planning-sheet.md": "",
    [`${directory}/package.json`]: JSON.stringify({
      name,
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
      },
    }),
    [`${directory}/agents.js`]: `export default ${JSON.stringify(instructions === null ? {} : { instructions })};`,
    [`${directory}/metalbrain/rules/subject.md`]: body,
    [`${directory}/metalbrain/skills/guide.md`]: body,
  });
}

function loadSource(project: ReturnType<typeof createProject>) {
  const provider = createConfigProvider({
    loadFallback() {
      throw new Error("The project states metalbrain's own config");
    },
    getReporter: createTestReporter,
  });

  return provider.load(project.root);
}

async function listActive(project: ReturnType<typeof createProject>) {
  const registry = await loadInstructionRegistry(await loadSource(project));

  return registry
    .filter(({ active }) => active)
    .map(({ entry }) => `${entry.kind}/${entry.name}`);
}

describe("the packages metalbrain's config lists", () => {
  test("contribute the instructions the config takes, installed and rendered", async () => {
    const project = createProject({
      extensions: [
        name,
        {
          [name]: {
            "agents.instructions": { guide: false },
          },
        },
      ],
    });

    const source = await loadSource(project);

    const active = await listActive(project);

    expect(active).toContain("rule/subject");
    expect(active).not.toContain("skill/guide");
    expect(await listFeatures(source)).toContain(name);

    await addAgentRules(await loadInstructionInputs(source), ["subject"]);

    await source.settleWrites();

    expect(project.read(".claude/rules/subject.md")).toContain(
      `<!-- @reference ${name}/metalbrain/rules/subject.md -->\n\nKnow the subject.`,
    );
  });

  test("are read from the module the host locates, in place of an unusable export", async () => {
    const project = createProject({
      extensions: [name],
      instructions: null,
      host: `{ locateExport: () => new URL("../source.mjs", import.meta.url).pathname }`,
    });

    project.write(
      "source.mjs",
      `export default ${JSON.stringify({ instructions: entries })};`,
    );

    expect(await listActive(project)).toContain("rule/subject");
  });

  test("leave planning's instructions and sheet to the choices on it", async () => {
    const planning = "@auaust/metalbrain/planning";
    const sheet = ".claude/rules/planning-sheet.md";

    const taken = createProject({ extensions: [], planning: true });

    expect(await listActive(taken)).toContain("skill/planning");

    expect([
      ...(await listGeneratedRules(await loadSource(taken))).keys(),
    ]).toEqual([sheet]);

    const refused = createProject({
      planning: true,
      extensions: {
        [planning]: {
          "agents.instructions": { planning: false },
          "agents.rules": false,
        },
      },
    });

    const active = await listActive(refused);

    expect(active).toContain("rule/github");
    expect(active).not.toContain("skill/planning");

    expect(await listGeneratedRules(await loadSource(refused))).toEqual(
      new Map(),
    );
  });

  test.each([
    [
      "a missing package",
      {
        extensions: ["@fixtures/absent"],
      },
      /"@fixtures\/absent".* is not installed; install it, or remove it/u,
    ],
    [
      "a package without instructions",
      {
        extensions: [name],
        instructions: null,
      },
      /"@fixtures\/subject", to fix there or remove[\s\S]*holds none of: instructions/u,
    ],
    [
      "a malformed instruction",
      {
        extensions: [name],
        instructions: [{ kind: "rules", name: "subject" }],
      },
      /"subject" from @fixtures\/subject in slot "agents\.instructions"/u,
    ],
    [
      "a choice on an entry the package lacks",
      {
        extensions: {
          [name]: {
            "agents.instructions": { tour: false },
          },
        },
      },
      /names "tour": no entry has that name; entries: rule\/subject, skill\/guide/u,
    ],
    [
      "a path in place of a package name",
      {
        extensions: ["./subject"],
      },
      /Expected an npm package name/u,
    ],
  ])("fail on %s", async (_, options, message) => {
    await expect(loadSource(createProject(options))).rejects.toThrow(message);
  });
});

test("engrenage's `./agents` export holds its instructions as plain data", () => {
  expect(structuredClone(agentContributions)).toEqual(agentContributions);
});

test("a listed package installed through a symlink is known by its real root", async () => {
  const project = createProject({ extensions: [name] });

  const store = project.resolve("store");

  await rename(project.resolve(directory), store);

  await symlink(store, project.resolve(directory));

  const { packages } = await (await loadSource(project)).loadContributions();

  expect(packages).toEqual([pathToFileURL(`${await realpath(store)}/`)]);
});
