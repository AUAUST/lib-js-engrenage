import type { ReferenceContext } from "#foundation/references";
import type { GitReader, PlanningOptions } from "#metalbrain/planning";
import type { Directory } from "#types";

/**
 * The context issue references resolve in: the current repository of `root` and
 * the registered ones, `loadOptions` called only once a short name needs them.
 */
export function createReferenceContext(
  git: Pick<GitReader, "readRepository">,
  root: Directory,
  loadOptions: () => Promise<Pick<PlanningOptions, "repositories">>,
): ReferenceContext {
  async function repository() {
    return git.readRepository(root);
  }

  async function registry() {
    const { repositories } = await loadOptions();

    return repositories();
  }

  return { repository, registry };
}
