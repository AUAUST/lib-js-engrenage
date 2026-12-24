import { resolve } from "node:path";

import { isWithin, relativeWithin } from "#metalbrain/files";
import { resolveAgentReference } from "#metalbrain/instructions/operations/resolveAgentReference.ts";
import { readPackageName } from "#metalbrain/instructions/utils/readPackageName.ts";
import type { InstructionOrigin } from "#metalbrain/instructions/types";
import type { Directory, File } from "#types";

/**
 * Where the text of the `@reference` block naming `reference` in `file` comes
 * from: a project snippet or a file the block names relatively by its own path,
 * any other by the reference, one that no longer resolves included.
 */
export async function locateInstruction(
  {
    root,
    snippetsDir,
    isOwned,
  }: {
    /**
     * Absolute path the project's paths resolve against.
     */
    root: Directory;
    snippetsDir: Directory | undefined;
    /**
     * Whether the project holds the file itself, outside its dependencies.
     */
    isOwned(file: File): Promise<boolean>;
  },
  reference: string,
  file: File,
): Promise<InstructionOrigin> {
  const shipped = {
    source: reference,
    contributor: readPackageName(reference),
  };

  let resolved: File;

  try {
    resolved = await resolveAgentReference(
      {
        resolve: (...paths) => resolve(root, ...paths),
        agents: { snippetsDir },
      },
      reference,
      resolve(root, file),
    );
  } catch {
    return shipped;
  }

  if (!(await isOwned(resolved))) {
    return shipped;
  }

  const isLocal = (
    reference.startsWith(".") ||
    (snippetsDir !== undefined &&
      isWithin(resolve(root, snippetsDir), resolved))
  );

  return {
    source: isLocal ? relativeWithin(root, resolved) : reference,
    contributor: undefined,
  };
}
