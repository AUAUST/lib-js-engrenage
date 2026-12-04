import {
  ruleFrontmatterKeys,
  rulesDirectory,
} from "#metalbrain/instructions/constants.ts";
import { getRegisteredTemplates } from "#metalbrain/instructions/operations/getRegisteredTemplates.ts";
import { createInstructionFile } from "#metalbrain/instructions/utils/createInstructionFile.ts";
import type { FragmentRenderer } from "#metalbrain/instructions/types/FragmentRenderer.ts";
import type { InstructionRegistry } from "#metalbrain/instructions/types/InstructionRegistry.ts";

export async function getRuleTemplates(config: {
  renderer: FragmentRenderer;
  instructions: InstructionRegistry;
}) {
  const templates = await getRegisteredTemplates("rule", config);

  return templates.map((template) => {
    const { name, paths, reference, body } = template;

    const frontmatter = {
      keys: ruleFrontmatterKeys,
      values: paths === undefined ? {} : { paths },
    };

    return {
      ...template,
      file: `${rulesDirectory}/${name}.md`,
      frontmatter,
      content: createInstructionFile({
        frontmatter: paths === undefined ? undefined : frontmatter.values,
        reference,
        body,
      }),
    };
  });
}
