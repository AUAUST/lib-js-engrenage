import { command, option } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands on backlog categories, whose actions ask `host`
 * once they run.
 */
export function createCategoryCommands(host: CommandHost) {
  return {
    categories: command({
      name: "categories",
      description: "List the backlog categories with their purposes.",
      annotations: [
        helpNotes({
          consider: "Before adding an entry, which `add` files under an existing category.",
        }),
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/backlog/actions/categories.ts");

        return run.bind(undefined, host);
      },
    }),
    create: command({
      name: "create",
      description: "Create an empty backlog category.",
      annotations: [
        helpNotes({ consider: "When no backlog category owns a finding." }),
      ],
      options: [
        option({
          name: "category",
          type: "string",
          placeholder: "name",
          description: "lowercase words joined by dashes",
          required: true,
        }),
        option({
          name: "purpose",
          type: "string",
          placeholder: "text",
          description: "the product or behavior the category owns",
          required: true,
        }),
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/backlog/actions/create.ts");

        return run.bind(undefined, host);
      },
      parse({ category, purpose }, _invocation) {
        return [category, purpose];
      },
    }),
  };
}
