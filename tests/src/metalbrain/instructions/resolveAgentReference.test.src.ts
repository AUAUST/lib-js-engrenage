import { join } from "node:path";

import { describe, expect, test } from "vitest";

import { resolveAgentReference } from "#metalbrain/instructions";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function createResolver(files: Record<string, string> = {}) {
  const project = createTemporaryProject({ "AGENTS.md": "", ...files });

  const context = {
    resolve: (...paths: string[]) => join(project.root, ...paths),
    agents: { snippetsDir: ".agents/snippets" },
  };

  const from = project.resolve("AGENTS.md");

  return {
    project,
    from,
    resolve(reference: string, file = from) {
      return resolveAgentReference(context, reference, file);
    },
  };
}

describe("resolveAgentReference", () => {
  test("resolves snippets, references relative to the file and package specifiers", async () => {
    const { project, resolve } = createResolver({
      ".agents/snippets/shared.md": "",
      "notes.md": "",
    });

    expect(await resolve("shared.md")).toBe(
      project.resolve(".agents/snippets/shared.md"),
    );

    expect(await resolve("./notes.md")).toBe(project.resolve("notes.md"));

    expect(
      await resolve(
        "@auaust/engrenage/metalbrain/sections/precedence.md",
        import.meta.filename,
      ),
    ).toMatch(/\/data\/metalbrain\/sections\/precedence\.md$/);
  });

  test("resolves package fragments exported only under the import condition", async () => {
    const { project, resolve } = createResolver({
      "node_modules/fragments/package.json": JSON.stringify({
        name: "fragments",
        type: "module",
        exports: {
          "./*.md": { import: "./*.md" },
        },
      }),
      "node_modules/fragments/shared.md": "",
    });

    expect(await resolve("fragments/shared.md")).toBe(
      project.resolve("node_modules/fragments/shared.md"),
    );
  });

  test("names the reference and the file when nothing matches", async () => {
    const { from, resolve } = createResolver();

    await expect(resolve("missing.md")).rejects.toThrow(
      `Cannot resolve reference "missing.md" in ${from}`,
    );
  });
});
