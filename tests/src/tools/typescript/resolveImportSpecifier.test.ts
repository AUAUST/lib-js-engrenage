import { describe, expect, test } from "vitest";

import { resolveImportSpecifier } from "@auaust/engrenage/typescript";

const imports = {
  "#config/*": "./config/*.ts",
  "#eslint/*": "./src/eslint/*.ts",
};

describe("resolveImportSpecifier", () => {
  test("maps a file back to its subpath import", () => {
    expect(resolveImportSpecifier(imports, "config/eslint/baseRules.ts")).toBe(
      "#config/eslint/baseRules",
    );
  });

  test("follows the default condition of conditional targets", () => {
    expect(
      resolveImportSpecifier(
        {
          "#types/*": {
            types: "./types/*.d.ts",
            default: "./src/types/*.ts",
          },
        },
        "src/types/File.ts",
      ),
    ).toBe("#types/File");
  });

  test("prefers the most specific subpath import", () => {
    expect(
      resolveImportSpecifier(
        { "#src/*": "./src/*.ts", "#types/*": "./src/types/*.ts" },
        "src/types/File.ts",
      ),
    ).toBe("#types/File");
  });

  test("prefers an exact target, keeping its import as written", () => {
    expect(
      resolveImportSpecifier(
        { "#src/*": "./src/*.ts", "#any/*": "./src/index.ts" },
        "src/index.ts",
      ),
    ).toBe("#any/*");
  });

  test("lets the wildcard of a target stand for nothing", () => {
    expect(resolveImportSpecifier({ "#src/*": "./src/*.ts" }, "src/.ts")).toBe(
      "#src/",
    );
  });

  test("rejects a target holding several wildcards", () => {
    expect(() => {
      return resolveImportSpecifier(
        { "#src/*": "./src/*/*.ts" },
        "bin/index.ts",
      );
    }).toThrow('has several "*"');
  });

  test("rejects a file no subpath import covers", () => {
    expect(() => {
      return resolveImportSpecifier(imports, "bin/engrenage/index.ts");
    }).toThrow("found 0");
  });
});
