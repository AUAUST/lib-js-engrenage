import { findLinkedConsumer } from "#workflows/cli/operations/findLinkedConsumer.ts";
import type { LinkedRun } from "#workflows/cli/types";

/**
 * Resolves what a run does when the working project records links, restoring
 * them and checking the linked checkouts' builds; loads nothing more without
 * recorded links.
 *
 * @returns `run` to run this copy's program with what to warn of, `defer`
 * with the checkout executable's URL to run instead, or `blocked` with the
 * error naming the fix.
 */
export async function prepareLinkedRun(
  executableUrl: string,
): Promise<LinkedRun> {
  const consumer = await findLinkedConsumer();

  if (consumer === undefined) {
    return { kind: "run", warnings: [] };
  }

  const {
    resolveLinkedRun,
  } = await import("#workflows/cli/operations/resolveLinkedRun.ts");

  return resolveLinkedRun(executableUrl, consumer);
}
