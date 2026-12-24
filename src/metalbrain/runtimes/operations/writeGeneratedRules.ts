import { stringify } from "yaml";

import { formatBlockMarker } from "#foundation/blocks";
import {
  endMarker,
  markdownBlocks,
  rulesDirectory,
} from "#metalbrain/instructions/constants";
import type { Filesystem } from "#metalbrain/files";
import type {
  DirectoryDescription,
  FragmentRenderer,
  GeneratedRule,
} from "#metalbrain/instructions";
import type { Directory, File, Files } from "#types";

function createFragment({ directives }: GeneratedRule): string {
  return directives
    .map((directive) => {
      return `${formatBlockMarker(markdownBlocks, directive)}\n${endMarker}`;
    })
    .join("\n\n");
}

/**
 * Writes the rules and directory descriptions the given generators return, and
 * removes the installed ones none returns any more.
 *
 * @throws {Error} A generator returns a rule outside those it owns.
 */
export async function writeGeneratedRules({
  filesystem,
  renderer,
  generators,
  installed,
}: {
  filesystem: Filesystem;
  renderer: FragmentRenderer;
  generators: readonly {
    /**
     * The rule the generator owns, with those below `<name>/`.
     */
    readonly name: string;
    /**
     * Who contributes the generator, named when it fails.
     */
    readonly owner: string;
    generate(
      directory: Directory,
    ): Promise<readonly (DirectoryDescription | GeneratedRule)[]>;
  }[];
  /**
   * Lists the rule files generators own, once the rules are written.
   */
  installed(): Promise<Files>;
}): Promise<void> {
  const written = new Set<File>();

  for (const { name, owner, generate } of generators) {
    for (const rule of await generate(rulesDirectory)) {
      if (rule.name !== name && !rule.name.startsWith(`${name}/`)) {
        throw new Error(
          `Generated rule "${rule.name}" of ${owner} lies outside the "${name}" rules it owns`,
        );
      }

      const file = `${rulesDirectory}/${rule.name}.md`;

      const body = "text" in rule
        ? rule.text
        : await renderer.render(createFragment(rule), file);

      const header = rule.paths === undefined
        ? ""
        : `---\n${stringify({ paths: rule.paths })}---\n\n`;

      await filesystem.write(file, `${header}${body.trim()}\n`);

      written.add(file);
    }
  }

  for (const file of await installed()) {
    if (!written.has(file)) {
      await filesystem.remove(file);
    }
  }
}
