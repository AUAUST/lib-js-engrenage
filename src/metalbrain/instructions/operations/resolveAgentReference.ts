import { resolveModulePath } from "exsolve";

import { pathExists } from "#foundation/filesystem/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

function isRelative(reference: string): boolean {
  return reference.startsWith("./") || reference.startsWith("../");
}

async function resolveSnippet(
  resolve: (...paths: string[]) => string,
  snippetsDir: Directory | undefined,
  reference: string,
): Promise<File | null> {
  if (snippetsDir === undefined || isRelative(reference)) {
    return null;
  }

  const snippet = resolve(snippetsDir, reference);

  return (await pathExists(snippet)) ? snippet : null;
}

// @debt `resolveModulePath` of exsolve resolves package specifiers synchronously
/**
 * Resolves the reference of an `@reference` marker found in `from` to a file: an
 * existing file of `agents.snippetsDir` for a non-relative reference, otherwise
 * the module the reference names, resolved from `from`.
 *
 * @throws {Error} The module cannot be resolved.
 */
export async function resolveAgentReference(
  {
    resolve,
    agents,
  }: {
    /**
     * Resolves paths against the project root.
     */
    resolve(...paths: string[]): string;
    /**
     * Resolved `agents` config section, read for its snippets directory.
     */
    agents: {
      /**
       * Directory of the project's snippets, overriding the references
       * named after them.
       */
      snippetsDir: Directory | undefined;
    };
  },
  reference: string,
  from: File,
): Promise<File> {
  const snippet = await resolveSnippet(resolve, agents.snippetsDir, reference);

  if (snippet !== null) {
    return snippet;
  }

  try {
    return resolveModulePath(reference, { from });
  } catch (error) {
    throw new Error(`Cannot resolve reference "${reference}" in ${from}`, {
      cause: error,
    });
  }
}
