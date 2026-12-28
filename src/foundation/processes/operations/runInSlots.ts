import { from } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

/**
 * Runs `run` on each item in turn, at most `slots` at once, and returns the
 * results in the items' order.
 */
export async function runInSlots<Item, Result>(
  items: readonly Item[],
  slots: number,
  run: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = [];

  const queue = items.entries();

  async function drain(): Promise<void> {
    for (const [index, item] of queue) {
      results[index] = await run(item);
    }
  }

  await awaitAll(from({ length: slots }, drain));

  return results;
}
