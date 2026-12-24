import { getMissingDefaultRules } from "#metalbrain/instructions/operations/getMissingDefaultRules.ts";
import { listReferenceFiles } from "#metalbrain/instructions/operations/listReferenceFiles.ts";
import { listMentionedFiles } from "#metalbrain/instructions/utils/listMentionedFiles.ts";
import { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";
import type { Filesystem } from "#metalbrain/files";
import type { FragmentRenderer } from "#metalbrain/instructions/ports";
import type { InstructionRegistry } from "#metalbrain/instructions/types";
import type { File, Globs } from "#types";

/**
 * The project files the filled `@reference` blocks of the instruction files
 * name and the project lacks, once per reference, each default rule with the
 * command installing it.
 */
export async function findMissingFragmentFiles({
  filesystem,
  instructions,
  renderer,
  instructionFiles,
  addRuleCommand,
}: {
  filesystem: Filesystem;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
  instructionFiles: Globs;
  /**
   * The host's command installing a rule, given its name.
   */
  addRuleCommand: string;
}): Promise<string[]> {
  const violations = new Map<string, Map<File, File>>();

  for (const file of await listReferenceFiles({
    filesystem,
    instructionFiles,
  })) {
    const content = (await filesystem.read(file)) ?? "";

    for (const { reference, body } of listReferenceBlocks(content)) {
      const missing = violations.get(reference) ?? new Map<File, File>();

      for (const path of listMentionedFiles(body)) {
        if (!missing.has(path) && !(await filesystem.exists(path))) {
          missing.set(path, file);
        }
      }

      if (missing.size > 0) {
        violations.set(reference, missing);
      }
    }
  }

  if (violations.size === 0) {
    return [];
  }

  const missingRules = await getMissingDefaultRules({
    filesystem,
    instructions,
    renderer,
  });

  const rules = new Map(
    missingRules.map(({ file, name }) => {
      return [file, name];
    }),
  );

  function describeMissing(path: File) {
    const rule = rules.get(path);

    return rule === undefined
      ? path
      : `${path}, the default rule ${addRuleCommand} ${rule} installs`;
  }

  return [...violations].flatMap(([reference, missing]) => {
    return [...missing].map(([path, file]) => {
      return `${reference} (in ${file}): ${describeMissing(path)}`;
    });
  });
}
