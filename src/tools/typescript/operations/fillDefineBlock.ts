import { isNonEmptyArray, iterable } from "@auaust/toolkit";
import { filter, find, join } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { split, trim, trimEnd } from "@auaust/toolkit/string";

import { identifierPattern } from "#tools/typescript/constants";
import { listDefineDeclarations } from "#tools/typescript/operations/listDefineDeclarations.ts";
import { inferType } from "#tools/typescript/utils/inferType.ts";
import type { DirectiveFill, ResolvedGlobal } from "#project/config";

function renderDescription(description: string | undefined): string {
  if (description === undefined) {
    return "";
  }

  const lines = split(trim(description), "\n");

  if (lines.length === 1) {
    return `/** ${join(lines, "")} */\n`;
  }

  const body = iterable.map(lines, (line) => {
    return trimEnd(` * ${line}`);
  });

  return `/**\n${iterable.join(body, "\n")}\n */\n`;
}

function renderType(global: ResolvedGlobal): string {
  if (global.kind === "declaration") {
    return global.type;
  }

  return global.type ?? inferType(global.value, global.exact);
}

function renderDeclaration([name, global]: [string, ResolvedGlobal]): string {
  const declaration = `declare const ${name}: ${renderType(global)};`;

  return `${renderDescription(global.description)}${declaration}`;
}

/**
 * Fills the `@define` block with a declaration of each global the file's scope
 * defines, named by a valid identifier.
 *
 * @throws {Error} The marker has arguments, or the file is no scope's
 * declarations file.
 */
export const fillDefineBlock: DirectiveFill = async ({
  args,
  file,
  config,
}) => {
  if (isNonEmptyArray(args)) {
    throw new Error(`"@define" takes no arguments in ${file}`);
  }

  const declarations = await listDefineDeclarations(config);

  const scope = find(declarations, (declaration) => {
    return declaration.file === file;
  });

  if (scope === undefined) {
    throw new Error(
      `"@define" fills only a scope's declarations file, not ${file}`,
    );
  }

  const { values } = await scope.config.resolve("define");

  const declared = filter(entries(values), ([name]) => {
    return identifierPattern.test(name);
  });

  return iterable.join(iterable.map(declared, renderDeclaration), "\n\n");
};
