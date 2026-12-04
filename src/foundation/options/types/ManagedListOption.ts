import type { ListOption } from "#foundation/options/types/ListOption.ts";

/**
 * A list option whose consumer holds its default: `true` keeps that default,
 * `false` disables the list.
 */
export type ManagedListOption<Item> = ListOption<Item> | boolean;
