import { matchesHookEntry } from "#metalbrain/claude/utils/matchesHookEntry.ts";
import type { HookDefinition } from "#metalbrain/claude/types";
import type { readHookGroups } from "#metalbrain/claude/utils/readHookGroups.ts";
import type { HookRoots } from "#metalbrain/runtimes";

/**
 * Whether the hook groups hold `hook` as sync writes it.
 */
export function hasHook(
  groups: ReturnType<typeof readHookGroups>,
  hook: HookDefinition,
  roots: HookRoots,
): boolean {
  return groups[hook.event]?.some((group) => {
    return (
      group.matcher === hook.matcher &&
      group.hooks?.some((entry) => matchesHookEntry(entry, hook, roots))
    );
  });
}
