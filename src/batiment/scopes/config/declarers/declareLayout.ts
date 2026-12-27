import { picklist, string } from "valibot";

import { unset } from "@auaust/nexus/options";

import { declare } from "#foundation/options";
import type { LayoutContext } from "#batiment/scopes/types";

const domainsLayout = "domains";

// @debt describes the `commands` and `programs` layouts, which the host contributes, and names extendo; each `layouts` entry should state its own description
export function declareLayout() {
  return declare(string(), {
    description: [
      "The layout shaping the environment's tree, by name: one the `layouts` slot holds, or `domains` for the namespace and domain walk.",
      "`commands` makes the environment root and every directory that is not a role a command group: its index declares it, the root group's `executable` file runs it and `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's index declares or loads.",
      "`programs` makes every directory of the environment root holding a `program` file a program a directory source mounts, which that file provides and whose optional `executable` file imports it and hands it to extendo's `launch`, every other directory there a domain the programs share, and every directory below a program that is not a role a command group, as `commands` shapes them.",
    ],
    schema(context: LayoutContext) {
      return picklist([domainsLayout, ...context.layouts]);
    },
    optional: unset(
      "the layout of the environment's namespace kind, otherwise `domains`",
    ),
  });
}
