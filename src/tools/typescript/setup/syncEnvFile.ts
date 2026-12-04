import { isNonEmptyArray } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { formatBlockMarker } from "#foundation/blocks/index.ts";
import {
  identifierPattern,
  typescriptBlocks,
} from "#tools/typescript/constants.ts";
import { listDefineDeclarations } from "#tools/typescript/operations/listDefineDeclarations.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { DefineDeclarations } from "#tools/typescript/types/DefineDeclarations.ts";

const marker = formatBlockMarker(typescriptBlocks, "define");

const markerLine = new RegExp(`^${RegExp.escape(marker)}$`, "m");

function appendBlock(content: string): string {
  const block = `${marker}\n${formatBlockMarker(typescriptBlocks, "end")}\n`;

  return content.trim() === "" ? block : `${content.trimEnd()}\n\n${block}`;
}

async function syncScopeEnvFile(
  filesystem: Filesystem,
  { file, config }: DefineDeclarations,
) {
  const current = (await filesystem.read(file)) ?? "";

  if (markerLine.test(current)) {
    return;
  }

  const { values } = await config.resolve("define");

  const declared = keys(values).filter((name) => {
    return identifierPattern.test(name);
  });

  if (!isNonEmptyArray(declared)) {
    return;
  }

  await filesystem.write(file, appendBlock(current));
}

/**
 * Appends an empty `@define` block to each scope's `src` declarations file,
 * creating the file when absent, for the `blocks` target to fill. Skips a scope
 * whose defined globals are not typed, whose `src` has no directory, whose file
 * has the block, or whose globals need no declaration.
 */
export async function syncEnvFile(config: LoadedConfig) {
  const { filesystem } = config.context;

  const declarations = await listDefineDeclarations(config);

  await Promise.all(
    declarations.map((declaration) => {
      return syncScopeEnvFile(filesystem, declaration);
    }),
  );
}
