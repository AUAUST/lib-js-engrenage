import { basename, extname, resolve } from "node:path";

import { readEntryExports } from "#tooling/eslint/operations/readEntryExports.ts";
import { defineRoleRule } from "#tools/eslint";

export const definerEntries = defineRoleRule({
  description: "A domain's definer is exported from the domain's entry.",
  messages: {
    missingEntry: "Add the entry `{{entry}}` exporting `{{name}}`.",
    notExported: "Export `{{name}}` from the entry `{{entry}}`.",
  },
  create(context, entity, { entryFile }) {
    const domain = entity.lineage.findLast(({ kind }) => kind === "domain");

    if (entryFile === undefined || domain === undefined) {
      return {};
    }

    const name = basename(context.filename, extname(context.filename));

    const entry = resolve(context.cwd, domain.path, entryFile);

    return {
      Program(node) {
        const exported = readEntryExports(entry);

        if (exported?.values.has(name) !== true) {
          context.report({
            node,
            messageId: exported === undefined ? "missingEntry" : "notExported",
            data: { name, entry: `${domain.path}/${entryFile}` },
          });
        }
      },
    };
  },
});
