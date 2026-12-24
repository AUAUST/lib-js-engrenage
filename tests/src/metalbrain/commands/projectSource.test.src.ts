import { join } from "node:path";

import { expect, test } from "vitest";

import {
  createCitationPolicy,
  loadFragmentRenderer,
  loadIssueCheckouts,
  loadLoadPlans,
  loadMetalbrainFacts,
  loadPlanningHost,
} from "#metalbrain/commands";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

test("answers planning without any host function", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/current"}',
    "engrenage.config.ts": "export default {};",
  });

  const config = await loadConfig(project.root);

  const source = {
    ...createProjectSource(config),
    host: {},
  };

  const planning = await loadPlanningHost(source);

  expect(planning.cache).toBe(
    join(source.root, "node_modules", ".cache", "issues"),
  );

  expect(
    await planning.settler.formatContent("#  Title", "note.md"),
  ).toBeUndefined();

  expect(await planning.git.readRepository(source.root)).toBe("acme/current");

  expect(await loadIssueCheckouts(source, source.root)).toEqual([]);
});

test("keeps metalbrain's own files uncitable without `listLocalFiles`", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { git: { local: { files: ["kept.md"] } } };',
  });

  const source = createProjectSource(await loadConfig(project.root));

  const paths = ["kept.md", ".ai/issues/1.draft.md"];

  expect(await createCitationPolicy(source).findUncitablePaths(paths)).toEqual([
    "kept.md",
  ]);

  expect(
    await createCitationPolicy({
      ...source,
      host: {},
    }).findUncitablePaths(paths),
  ).toEqual([".ai/issues/1.draft.md"]);
});

test("renders with metalbrain's own names and directives alone without a host's", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
  });

  const source = {
    ...createProjectSource(await loadConfig(project.root)),
    host: {},
  };

  const { fragments } = await loadMetalbrainFacts(source);

  expect([...fragments.extensions]).toEqual([
    "@auaust/metalbrain",
    "@auaust/metalbrain/claude",
  ]);

  expect((await loadLoadPlans(source)).has("claude")).toBe(true);

  const { render } = await loadFragmentRenderer(source);

  await expect(
    render("<!-- @greeting -->\n<!-- @end -->", "note.md"),
  ).rejects.toThrow(/word-caps/u);
});

test("names a host's directives among the known ones, refusing metalbrain's own", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default {};",
  });

  const source = createProjectSource(await loadConfig(project.root));

  const { render } = await loadFragmentRenderer({
    ...source,
    host: {
      listFillers: () => {
        return { greeting: () => "Hello" };
      },
    },
  });

  await expect(
    render("<!-- @unknown -->\n<!-- @end -->", "note.md"),
  ).rejects.toThrow(/greeting/u);

  await expect(
    loadFragmentRenderer({
      ...source,
      host: {
        listFillers: () => {
          return { owners: () => "Hello" };
        },
      },
    }),
  ).rejects.toThrow("@owners");
});

test("fills the Compass and the planning sheet itself, the sheet's directive known only with planning", async () => {
  async function loadRenderer(options: string) {
    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default ${options};`,
    });

    const source = createProjectSource(
      await loadConfig(project.root, { reporter: createTestReporter() }),
    );

    return loadFragmentRenderer({
      ...source,
      host: {},
    });
  }

  const unset = await loadRenderer("{ github: { planning: false } }");

  await expect(
    unset.render("<!-- @compass -->\n<!-- @end -->", "note.md"),
  ).resolves.toContain(
    "set it as `agents.compass` in the engrenage config, then run `pnpm engrenage sync`",
  );

  const sheet = "<!-- @planning-sheet -->\n<!-- @end -->";

  await expect(unset.render(sheet, "note.md")).rejects.toThrow(/compass/u);

  const set = await loadRenderer(
    '{ agents: { compass: "Sells boats." }, github: { planning: true } }',
  );

  await expect(
    set.render("<!-- @compass -->\n<!-- @end -->", "note.md"),
  ).resolves.toContain("Sells boats.");

  await expect(set.render(sheet, "note.md")).resolves.toContain("Repositories");
});
