import type { GlobGroup } from "#types/GlobGroup.ts";

/**
 * Awaits the preset's groups now, deferring a rejection to the first read, so
 * only a block using the preset fails.
 */
export async function settlePreset(
  groups: Promise<readonly GlobGroup[]>,
): Promise<() => readonly GlobGroup[]> {
  try {
    const settled = await groups;

    return () => settled;
  } catch (error) {
    return () => {
      throw error;
    };
  }
}
