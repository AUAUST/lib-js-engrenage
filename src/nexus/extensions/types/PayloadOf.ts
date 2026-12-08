import type { HookEntry } from "#nexus/extensions/types/HookEntry.ts";

export type PayloadOf<Entry> = Entry extends HookEntry<infer Payload>
  ? Payload
  : never;
