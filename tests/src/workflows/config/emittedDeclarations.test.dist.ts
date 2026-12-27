import {
  createProgram,
  flattenDiagnosticMessageText,
  getPreEmitDiagnostics,
  ModuleKind,
  ModuleResolutionKind,
  ScriptTarget,
} from "typescript";
import { expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";

test("a project without nexus emits declarations inferred from the config's types", () => {
  const project = createTemporaryProject({
    "package.json": '{"name":"consumer","type":"module"}',
    "shared.ts": `import type { ConfigInput } from "@auaust/engrenage/config";

declare const config: Required<ConfigInput>;
declare const extensions: Exclude<ConfigInput["extensions"], readonly unknown[] | undefined>;
declare const tests: Exclude<ConfigInput["tests"], false | undefined>;

export const { packageScripts } = config;
export const { dirs } = tests;
export const everyExtension = extensions["*"];
`,
  });

  linkPackage(
    "@auaust/engrenage",
    project.resolve("node_modules/@auaust/engrenage"),
  );

  const program = createProgram([project.resolve("shared.ts")], {
    declaration: true,
    emitDeclarationOnly: true,
    exactOptionalPropertyTypes: true,
    module: ModuleKind.NodeNext,
    moduleResolution: ModuleResolutionKind.NodeNext,
    outDir: project.resolve("dist"),
    skipLibCheck: true,
    strict: true,
    target: ScriptTarget.ESNext,
    types: [],
  });

  const messages = map(getPreEmitDiagnostics(program), ({ messageText }) => {
    return flattenDiagnosticMessageText(messageText, "\n");
  });

  expect(messages).toEqual([]);

  program.emit();

  expect(project.read("dist/shared.d.ts")).not.toContain("@auaust/nexus");
});
