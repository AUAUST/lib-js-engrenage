import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function resolveGithub(
  options: string,
  files: Readonly<Record<string, string>> = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module" }),
    "engrenage.config.ts": `export default { runtime: { node: 24 }, github: ${options} };`,
    ...files,
  });

  return (await loadConfig(project.root)).resolve("github");
}

async function resolveRepositories(
  configured: string,
  files?: Readonly<Record<string, string>>,
) {
  const {
    repositories,
  } = await resolveGithub(`{ repositories: ${configured} }`, files);

  return repositories();
}

describe("github.repositories", () => {
  test("reads full names and URLs, and drops any name", async () => {
    await expect(
      resolveRepositories(
        '{ tool: { repository: "https://github.com/acme/tool", visibility: "public" }, own: { repository: "jane_acme/own", visibility: "private" }, "lib.js": false }',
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
      resolveRepositories(
        '{ "lib.js": { repository: "acme/lib", visibility: "public" } }',
      ),
    ).rejects.toThrow("Short name `lib.js` cannot be read in a reference");
  });

  test("refuses what names no repository or states no visibility", async () => {
    await expect(
      resolveRepositories(
        '{ tool: { repository: "acme", visibility: "public" } }',
      ),
    ).rejects.toThrow("repositories");

    await expect(resolveRepositories('{ tool: "acme/tool" }')).rejects.toThrow(
      "visibility",
    );
  });

  test("registers the current package and its installed same-scope dependencies, but those dropped", async () => {
    const files = {
      "package.json": JSON.stringify({
        name: "@scope/app",
        type: "module",
        repository: "github:scope/app",
        dependencies: { "@scope/lib": "1.0.0", "@other/x": "1.0.0" },
      }),
      "node_modules/@scope/lib/package.json": JSON.stringify({
        name: "@scope/lib",
        repository: "github:scope/lib-js-lib",
      }),
      "node_modules/@other/x/package.json": JSON.stringify({
        name: "@other/x",
        repository: "github:other/x",
      }),
    };

    expect([...(await resolveRepositories("{}", files))]).toEqual([
      ["app", "scope/app"],
      ["lib", "scope/lib-js-lib"],
    ]);

    expect([
      ...(await resolveRepositories(
        '{ lib: false, extra: { repository: "o/r", visibility: "public" } }',
        files,
      )),
    ]).toEqual([
      ["app", "scope/app"],
      ["extra", "o/r"],
    ]);
  });
});

describe("github.contract", () => {
  test("names the GitHub counterpart of a meaning", async () => {
    const {
      contract,
    } = await resolveGithub('{ contract: { types: { plan: "Roadmap" } } }');

    expect(contract.types.plan).toBe("Roadmap");
  });

  test("is not hinted at by the unknown key `protocol`", async () => {
    const failure = resolveGithub("{ protocol: {} }");

    await expect(failure).rejects.toThrow('Unknown key "protocol"');

    await expect(failure).rejects.not.toThrow("contract");
  });
});
