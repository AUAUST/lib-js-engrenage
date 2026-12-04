import type { SkillRendering } from "#metalbrain/instructions/types/SkillRendering.ts";
import type { BlockFillers } from "#types/BlockFillers.ts";

/**
 * Fills a block naming one of `files` with the repository-relative path of its
 * copy beside the installed skill, and passes the name to `onFill`.
 */
export function createSkillFileFiller(
  { directory, skill }: Pick<SkillRendering, "directory" | "skill">,
  {
    kind,
    files,
    onFill,
  }: {
    /**
     * Whether `files` are the skill's supporting or shared files, as
     * errors name them.
     */
    kind: "supporting" | "shared";
    /**
     * Files of that kind a block may name.
     */
    files: readonly string[];
    /**
     * Called with each file a block names.
     */
    onFill?: ((file: string) => void) | undefined;
  },
): BlockFillers[string] {
  return (...args) => {
    const [file, ...others] = args;

    if (file === undefined || others.length > 0 || !files.includes(file)) {
      throw new Error(
        `Expected one ${kind} file of skill "${skill}": ${files.length === 0 ? "none" : files.join(", ")}`,
      );
    }

    onFill?.(file);

    return `\`${directory}/${skill}/${file}\``;
  };
}
