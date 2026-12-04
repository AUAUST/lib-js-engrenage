import { formatContent, loadFormatter } from "#project/format/index.ts";
import type { InstructionFormatter } from "#metalbrain/instructions/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

/**
 * The project's formatter as metalbrain formats generated instructions with it:
 * leaving content unchanged when the project has none.
 */
export async function loadInstructionFormatter(
  config: LoadedConfig,
): Promise<InstructionFormatter> {
  const formatter = await loadFormatter(config);

  async function format(content: string, path: File): Promise<string> {
    return formatter === undefined
      ? content
      : await formatContent(content, {
          path,
          config,
          formatter,
        });
  }

  return format;
}
