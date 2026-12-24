import {
  createProgram,
  forEachChild,
  isFunctionDeclaration,
  ModuleKind,
  ModuleResolutionKind,
  type Program,
  type Symbol,
} from "typescript";
import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { entrypoint } from "#project/roles";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";
import { getSurfaceIndex } from "#tools/eslint/defaults/utils/getSurfaceIndex.ts";

const files = {
  "src/project/feature/entry.ts": 'export { shipped } from "./index";\n',
  "src/project/feature/index.ts": 'export { shipped, shared } from "./utils/functions";\n',
  "src/project/feature/utils/functions.ts": "export function shipped(): void {}\n\nexport function shared(): void {}\n\nexport function local(): void {}\n\nfunction hidden(): void {}\n\nexport { hidden as aliased };\n\nfunction internal(): void {}\n",
};

function symbolNamed(program: Program, file: string, name: string): Symbol {
  const source = program.getSourceFile(file);

  let found: Symbol | undefined;

  if (source !== undefined) {
    forEachChild(source, (node) => {
      if (isFunctionDeclaration(node) && node.name?.text === name) {
        found = program.getTypeChecker().getSymbolAtLocation(node.name);
      }
    });
  }

  if (found === undefined) {
    throw new Error(`No function ${name} in ${file}`);
  }

  return found;
}

describe("getSurfaceIndex", () => {
  test(
    "answer each reach and share one index per program",
    async () => {
      const project = createTemporaryProject({
        "package.json": JSON.stringify({ name: "library", type: "module" }),
        "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entrypoint())}, structure: { layers: ["project"] } } };\n`,
        ...files,
      });

      mockCwd(project.root);

      const entities = await (
        await loadConfig(project.root)
      ).resolve("entities");

      const functions = project.resolve(
        "src/project/feature/utils/functions.ts",
      );

      const program = createProgram(
        Object.keys(files).map((file) => project.resolve(file)),
        {
          module: ModuleKind.ESNext,
          moduleResolution: ModuleResolutionKind.Bundler,
          noEmit: true,
        },
      );

      const surface = getSurfaceIndex(program, entities);

      function reachesOf(name: string) {
        const symbol = symbolNamed(program, functions, name);

        return (["package", "domain", "module"] as const).filter((reach) => {
          return surface.isExported(symbol, reach);
        });
      }

      expect(getSurfaceIndex(program, entities)).toBe(surface);
      expect(reachesOf("shipped")).toEqual(["package", "domain", "module"]);
      expect(reachesOf("shared")).toEqual(["domain", "module"]);
      expect(reachesOf("local")).toEqual(["module"]);
      expect(reachesOf("hidden")).toEqual(["module"]);
      expect(reachesOf("internal")).toEqual([]);
    },
    binaryTimeout,
  );
});
