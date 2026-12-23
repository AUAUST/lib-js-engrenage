import { expect, test } from "vitest";

import { resolveRegisteredEnvironments } from "#batiment/environments";
import { collectLanguages } from "#batiment/languages";
import { createStrayClassifier } from "#batiment/structure";

test("reads an environment only an enclosing scope registers from that scope", () => {
  const registered = resolveRegisteredEnvironments(
    [
      {
        name: "node",
        languages: ["typescript"],
      },
    ],
    [
      {
        name: "server",
        preset: "node",
        dirs: ["packages"],
        files: [],
      },
    ],
    ".",
  );

  const classify = createStrayClassifier({
    scope: "packages/ui",
    namespaces: [],
    languages: collectLanguages([
      {
        name: "javascript",
        contributes: {
          languages: [{ name: "javascript", extensions: [".mjs"] }],
        },
      },
    ]),
    registered,
    placements: {
      dirs: { packages: "server" },
      files: {},
    },
  });

  expect(classify("lib", "packages/ui/lib/legacy.mjs")).toMatchObject({
    code: "unselected-language",
    language: "javascript",
    environment: "server",
    selected: ["typescript"],
  });

  expect(classify("lib", "elsewhere/legacy.mjs")).toMatchObject({
    code: "unclassified-file",
  });
});
