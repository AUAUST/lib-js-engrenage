import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { jsonIndentation } from "#project/format/constants";
import { writePackageJsonValue } from "#project/package/operations/writePackageJsonValue.ts";

const manifest = `{
  "name": "project",
  "type": "module",
  "devDependencies": {
    "eslint": "^10.0.0",
    "vitest": "^5.0.0"
  },
  "publishConfig": {}
}
`;

describe("writePackageJsonValue", () => {
  test("inserts properties in the canonical order and collection keys alphabetically", () => {
    const withPrettier = writePackageJsonValue(
      manifest,
      "package.json",
      ["prettier"],
      "@auaust/engrenage/prettier",
      jsonIndentation,
    );

    const withDependency = writePackageJsonValue(
      withPrettier,
      "package.json",
      ["devDependencies", "prettier"],
      "^3.0.0",
      jsonIndentation,
    );

    const parsed: unknown = JSON.parse(withDependency);

    expect(parsed).toEqual({
      name: "project",
      type: "module",
      devDependencies: {
        eslint: "^10.0.0",
        prettier: "^3.0.0",
        vitest: "^5.0.0",
      },
      prettier: "@auaust/engrenage/prettier",
      publishConfig: {},
    });

    expect(withDependency.indexOf('"prettier": "@auaust')).toBeGreaterThan(
      withDependency.indexOf('"devDependencies"'),
    );

    expect(withDependency.indexOf('"prettier": "@auaust')).toBeLessThan(
      withDependency.indexOf('"publishConfig"'),
    );

    expect(withDependency.indexOf('"prettier": "^3')).toBeLessThan(
      withDependency.indexOf('"vitest"'),
    );
  });

  test("creates a missing collection at its canonical position", () => {
    const content = writePackageJsonValue(
      '{\n  "name": "project",\n  "publishConfig": {}\n}\n',
      "package.json",
      ["scripts", "ci:test"],
      "vitest run",
      jsonIndentation,
    );

    expect(content).toBe(`{
  "name": "project",
  "scripts": {
    "ci:test": "vitest run"
  },
  "publishConfig": {}
}
`);
  });

  test("inserts scripts grouped by lifecycle and name prefix, as the package.json lint orders them", () => {
    const content = ["manifests", "ci:build", "app"].reduce(
      (written, script) => {
        return writePackageJsonValue(
          written,
          "package.json",
          ["scripts", script],
          `engrenage run ${script}`,
          jsonIndentation,
        );
      },
      '{\n  "scripts": {\n    "prebuild": "a",\n    "build": "b",\n    "postbuild": "c",\n    "ci-lint": "d",\n    "test": "e"\n  }\n}\n',
    );

    const scripts = map(
      [...content.matchAll(/^ {4}"([^"]+)"/gmu)],
      ([, name]) => {
        return name;
      },
    );

    expect(scripts).toEqual([
      "app",
      "prebuild",
      "build",
      "postbuild",
      "ci:build",
      "ci-lint",
      "manifests",
      "test",
    ]);
  });

  test("creates the objects a nested location lies in, then writes into them", () => {
    const location = ["publishConfig", "bin", "cli"] as const;

    const created = writePackageJsonValue(
      manifest,
      "package.json",
      location,
      "./dist/bin/cli.mjs",
      jsonIndentation,
    );

    const added = writePackageJsonValue(
      created,
      "package.json",
      ["publishConfig", "bin", "a"],
      "./dist/bin/a.mjs",
      jsonIndentation,
    );

    expect(JSON.parse(added)).toMatchObject({
      publishConfig: {
        bin: { a: "./dist/bin/a.mjs", cli: "./dist/bin/cli.mjs" },
      },
    });

    expect(added.indexOf('"a"')).toBeLessThan(added.indexOf('"cli"'));
  });
});
