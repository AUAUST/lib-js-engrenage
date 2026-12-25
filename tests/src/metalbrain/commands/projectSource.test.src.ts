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
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

async function loadSource(options: string) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": `export default ${options};`,
  });

  return loadOwnSource(project.root);
}

test("answers planning without any host function", async () => {
  const source = {
    ...(await loadSource('{ github: { repository: "acme/current" } }')),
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
  const source = await loadSource(
    '{ host: { listLocalFiles: () => ["kept.md"] } }',
  );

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
  const source = {
    ...(await loadSource('{ preferred: ["claude"] }')),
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
  const source = await loadSource("{}");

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
    return loadFragmentRenderer({
      ...(await loadSource(options)),
      host: {},
    });
  }

  const unset = await loadRenderer("{ github: { planning: false } }");

  await expect(
    unset.render("<!-- @compass -->\n<!-- @end -->", "note.md"),
  ).resolves.toContain(
    "set it as `compass` in `.config/metalbrain.mjs`, then run `pnpm metalbrain sync`",
  );

  const sheet = "<!-- @planning-sheet -->\n<!-- @end -->";

  await expect(unset.render(sheet, "note.md")).rejects.toThrow(/compass/u);

  const set = await loadRenderer(
    '{ compass: "Sells boats.", github: { planning: true } }',
  );

  await expect(
    set.render("<!-- @compass -->\n<!-- @end -->", "note.md"),
  ).resolves.toContain("Sells boats.");

  await expect(set.render(sheet, "note.md")).resolves.toContain("Repositories");
});
