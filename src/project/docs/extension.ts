import { tagSetEntry } from "#project/docs/constants.ts";
import type { Extension } from "#project/config/index.ts";

/**
 * Owns the `docs` key and the `docs.tags` slot, and contributes the
 * conventional doc tags.
 */
export default {
  name: "project/docs",
  owns: {
    slots: {
      "docs.tags": { entry: tagSetEntry },
    },
    keys: {
      docs: {
        scope: "project",
        input: "docs",
        async load() {
          const {
            docsSection,
          } = await import("#project/docs/config/sections/docsSection.ts");

          return docsSection;
        },
      },
    },
  },
  contributes: {
    "docs.tags": [
      {
        name: "project/docs",
        async load() {
          const {
            listConventionalTags,
          } = await import("#project/docs/utils/listConventionalTags.ts");

          return listConventionalTags();
        },
      },
    ],
  },
} satisfies Extension;
