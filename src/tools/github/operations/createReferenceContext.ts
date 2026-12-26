import { readRepository } from "#tools/github/operations/readRepository.ts";
import type { ReferenceContext } from "#foundation/references";
import type { LoadedConfig } from "#project/config";

/**
 * The context issue references resolve in: the current repository of
 * `config`'s project and those its `github` section registers, each read once
 * a reference needs it.
 */
export function createReferenceContext(config: LoadedConfig): ReferenceContext {
  return {
    async repository() {
      return readRepository(config.context.root);
    },
    async registry() {
      const { repositories } = await config.resolve("github");

      return repositories();
    },
  };
}
