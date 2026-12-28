import type { HostFunctions } from "@auaust/metalbrain/config";

import { formatContent, loadFormatter } from "#project/format";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The project's formatter as metalbrain formats generated instructions with it:
 * leaving content unchanged when the project has none.
 */
export async function loadInstructionFormatter(
  config: LoadedConfig,
): Promise<NonNullable<HostFunctions["format"]>> {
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
