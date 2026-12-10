import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";

describe("listLocalFilePatterns", () => {
  test("appends the drafts, handoffs and reports directories to the .gitignore patterns", async () => {
    const { project } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\n",
      },
      [],
    );

    expect(await listLocalFilePatterns(await loadConfig(project.root))).toEqual(
      ["node_modules", ".ai/issues/", ".ai/handoffs/", ".ai/reports/"],
    );
  });
});
