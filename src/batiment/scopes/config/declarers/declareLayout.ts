import { picklist, string } from "valibot";

import { declare, unset } from "#foundation/options/index.ts";
import type { LayoutContext } from "#batiment/scopes/types/LayoutContext.ts";

const domainsLayout = "domains";

export function declareLayout() {
  return declare(string(), {
    description: [
      "The layout shaping the environment's tree, by name: one the `layouts` slot holds, or `domains` for the namespace and domain walk.",
      "`commands` makes the environment root and every directory that is not a role a command group: its `index.ts` declares it, the root group's `executable.ts` runs it and `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's `index.ts` declares or loads.",
      "`programs` makes every directory of the environment root holding a `program.ts` a program a directory source mounts, which that file default-exports and whose optional `executable.ts` imports it and hands it to nexus's `launch`, every other directory there a domain the programs share, and every directory below a program that is not a role a command group, as `commands` shapes them.",
    ],
    schema(context: LayoutContext) {
      return picklist([domainsLayout, ...context.layouts]);
    },
    optional: unset(
      "the layout of the environment's namespace kind, otherwise `domains`",
    ),
  });
}
