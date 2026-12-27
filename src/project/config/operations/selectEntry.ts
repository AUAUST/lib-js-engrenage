import { find, join, map } from "@auaust/toolkit/array";
import type { EntryOf, SlotOf } from "@auaust/nexus/extensions";

import type { ConfigResolver, Extension } from "#project/config/types";

export async function selectEntry<Slot extends SlotOf<Extension>>(
  config: ConfigResolver,
  slot: Slot,
  {
    key,
    name,
    preferred,
  }: {
    key: string;
    name: string | false | undefined;
    preferred?: string | undefined;
  },
): Promise<EntryOf<Extension, Slot> | false> {
  const { registry } = config.context;

  if (name === false) {
    return false;
  }

  if (name !== undefined) {
    const {
      entry,
    } = await registry.select(slot, name, config, `config key "${key}"`);

    return entry;
  }

  const active = await registry.contributions(slot, config);

  const match = find(active, ({ entry }) => {
    return preferred !== undefined && entry.name === preferred;
  });

  if (match !== undefined) {
    return match.entry;
  }

  const [first, ...others] = active;

  if (first === undefined) {
    return false;
  }

  if (others.length > 0) {
    const names = map(active, ({ extension, entry }) => {
      return `"${entry.name ?? ""}" from ${extension.name}`;
    });

    throw new Error(
      `Config key "${key}" is unset, but slot "${slot}" has several active entries: ${join(names, ", ")}; set it to one of them or false`,
    );
  }

  return first.entry;
}
