import type { HookEntry } from "#foundation/extensions/types/HookEntry.ts";

export type PayloadOf<Entry> = Entry extends HookEntry<infer Payload>
  ? Payload
  : never;
