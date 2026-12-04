import { listReferenceFiles } from "#metalbrain/instructions/operations/listReferenceFiles.ts";
import { formatReferenceMarker } from "#metalbrain/instructions/utils/formatReferenceMarker.ts";
import { listReferences } from "#metalbrain/instructions/utils/listReferences.ts";
import { relocateInstructionReference } from "#metalbrain/instructions/utils/relocateInstructionReference.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { Reporter } from "#nexus/reports/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { Globs } from "#types/Globs.ts";

// @debt a snippet named after a fragment's `formerly` name, a renamed rule or skill, stays silent although no marker names it anymore
async function warnFormerSnippets(config: {
  filesystem: Filesystem;
  snippetsDir: Directory | undefined;
  reporter: Reporter;
}) {
  const { snippetsDir } = config;

  if (snippetsDir === undefined) {
    return;
  }

  for (const snippet of await config.filesystem.glob(
    `${snippetsDir}/**/*.md`,
  )) {
    const reference = snippet.slice(snippetsDir.length + 1);
    const relocated = relocateInstructionReference(reference);

    if (relocated !== reference) {
      config.reporter.warn(
        `${snippet} overrides the former reference "${reference}", which no marker names anymore: move it to ${snippetsDir}/${relocated}`,
      );
    }
  }
}

// @debt markers naming an external extension's former `agents/<kind>/` fragments are left unresolvable, as only engrenage's own locations are relocated
/**
 * Rewrites the `@reference` markers of instruction files that name an
 * engrenage fragment by its former location, and warns about each snippet of
 * `agents.snippetsDir` still at a former location.
 */
export async function migrateInstructionLocations(config: {
  /**
   * Project filesystem the instruction files and snippets are read from
   * and written to.
   */
  filesystem: Filesystem;
  /**
   * Globs of the instruction files whose markers are rewritten.
   */
  instructionFiles: Globs;
  /**
   * Directory of the project's snippets, checked for former locations.
   */
  snippetsDir: Directory | undefined;
  /**
   * Receives a warning per snippet at a former location.
   */
  reporter: Reporter;
}) {
  const { filesystem } = config;

  await warnFormerSnippets(config);

  for (const file of await listReferenceFiles(config)) {
    const content = await filesystem.read(file);

    if (content === undefined) {
      continue;
    }

    const rewritten = listReferences(content).reduce((current, reference) => {
      const relocated = relocateInstructionReference(reference);

      return relocated === reference
        ? current
        : current
            .split(formatReferenceMarker(reference))
            .join(formatReferenceMarker(relocated));
    }, content);

    if (rewritten !== content) {
      await filesystem.write(file, rewritten);
    }
  }
}
