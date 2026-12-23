import { isWithin, relativeWithin } from "#foundation/filesystem";
import {
  resolveAgentReference,
  type InstructionOrigin,
} from "#metalbrain/instructions";
import { isProjectFile } from "#tools/metalbrain/operations/isProjectFile.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

function readPackageName(specifier: string): string {
  return specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");
}

/**
 * Where the text of the `@reference` block naming `reference` in `file` comes
 * from: a project snippet or a file the block names relatively by its own path,
 * any other by the reference, one that no longer resolves included.
 */
export async function locateInstruction(
  config: LoadedConfig,
  reference: string,
  file: File,
): Promise<InstructionOrigin> {
  const { path: resolve, root } = config.context;

  const agents = await config.resolve("agents");

  const shipped = {
    source: reference,
    contributor: readPackageName(reference),
  };

  let resolved: File;

  try {
    resolved = await resolveAgentReference(
      { resolve, agents },
      reference,
      resolve(file),
    );
  } catch {
    return shipped;
  }

  if (!(await isProjectFile(root, resolved))) {
    return shipped;
  }

  const { snippetsDir } = agents;

  const isLocal = (
    reference.startsWith(".") ||
    (snippetsDir !== undefined && isWithin(resolve(snippetsDir), resolved))
  );

  return {
    source: isLocal ? relativeWithin(root, resolved) : reference,
    contributor: undefined,
  };
}
