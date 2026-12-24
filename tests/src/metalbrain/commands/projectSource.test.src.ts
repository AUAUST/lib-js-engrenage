import { join } from "node:path";

import { expect, test } from "vitest";

import { loadIssueCheckouts, loadPlanningHost } from "#metalbrain/commands";
import { loadConfig } from "#project/config/services/loadConfig.ts";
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
