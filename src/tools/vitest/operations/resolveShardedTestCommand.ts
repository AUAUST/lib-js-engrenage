import type { LoadedConfig } from "#project/config";

/**
 * The tests CI shards run, while `github.testShards` exceeds 1.
 */
export async function resolveShardedTestCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { testShards } = await config.resolve("github");

  return testShards > 1 ? "engrenage vitest" : undefined;
}
