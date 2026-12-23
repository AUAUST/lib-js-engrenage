import { formatContent, loadFormatter } from "#project/format";
import { formatChanges } from "#project/sync";
import type { DraftSettler } from "#metalbrain/planning";
import type { LoadedConfig } from "#project/config";

/**
 * Formats planning's writes with the project's formatter and flushes
 * them to its files.
 */
export function createDraftSettler(config: LoadedConfig): DraftSettler {
  return {
    async formatContent(content, path) {
      const formatter = await loadFormatter(config);

      return formatter === undefined
        ? undefined
        : formatContent(content, {
            path,
            config,
            formatter,
          });
    },
    async formatWrites() {
      await formatChanges(config);
    },
    async settle() {
      await config.context.filesystem.flush();
    },
  };
}
