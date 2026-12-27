import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const roles = `[...${renderCodeRoles()}, { name: "guards", companions: "theme/src/shape/notes/<name>.ts" }, { name: "notes" }]`;

const config = `export default {
  environments: { src: { execution: { globals: "node", syntax: 24 } } },
  workspaces: { globs: { theme: { name: "theme", src: { roles: ${roles} }, tests: { mirror: true } } } },
};
`;

const value = "export const thing = 1;\n";

const files = {
  "src/thing/index.ts": value,
  "theme/.workspace.json": "{}",
  "theme/package.json": JSON.stringify({ name: "theme", type: "module" }),
  "theme/src/shape/index.ts": value,
  "theme/src/shape/errors/thing.ts": value,
  "theme/src/shape/guards/thing.ts": value,
  "theme/src/shape/guards/other.ts": value,
  "theme/src/shape/notes/thing.ts": value,
  "theme/tests/src/shape/thing.test.ts": 'import "vitest";\n',
  "theme/tests/shape/deep/thing.test.ts": 'import "vitest";\n',
};

function isBatiment(ruleId: string): boolean {
  return startsWith(ruleId, "batiment/");
}

describe("structure rules in a workspace", () => {
  test("judge its files by their paths from the project root", async () => {
    const { lint } = await createProjectLinter(config, files);

    async function report(file: string) {
      return map(await lint(file, isBatiment), ({ message }) => message);
    }

    expect(await report("theme/src/shape/errors/thing.ts")).toEqual([]);
    expect(await report("theme/src/shape/guards/thing.ts")).toEqual([]);
    expect(await report("theme/tests/src/shape/thing.test.ts")).toEqual([]);

    expect(await report("theme/src/shape/guards/other.ts")).toEqual([
      "The guards role requires theme/src/shape/notes/other.ts for this module; create it.",
    ]);

    expect(await report("theme/tests/shape/deep/thing.test.ts")).toEqual([
      "`theme/tests/shape/deep/thing.test.ts` sits in `theme/tests/shape`, a directory the structure leaves unclassified; classify it.",
    ]);
  });
});
