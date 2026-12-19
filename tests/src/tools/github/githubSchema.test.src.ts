import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function resolveRepositories(configured: string) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module" }),
    "engrenage.config.ts": `export default { runtime: { node: 24 }, github: { repositories: ${configured} } };`,
  });

  const config = await loadConfig(project.root);

  const { repositories } = await config.resolve("github");

  return repositories();
}

describe("github.repositories", () => {
  test("reads full names and URLs, and drops any name", async () => {
    await expect(
      resolveRepositories(
        '{ tool: "https://github.com/acme/tool", own: "jane_acme/own", "lib.js": false }',
      ),
    ).resolves.toEqual(
      new Map([
        ["tool", "acme/tool"],
        ["own", "jane_acme/own"],
      ]),
    );
  });

  test("refuses a short name no reference can hold, saying why", async () => {
    await expect(
      resolveRepositories('{ "lib.js": "acme/lib" }'),
    ).rejects.toThrow("Short name `lib.js` cannot be read in a reference");
  });

  test("refuses what names no repository", async () => {
    await expect(resolveRepositories('{ tool: "acme" }')).rejects.toThrow(
      "repositories",
    );
  });
});
