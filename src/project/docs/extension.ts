import { tagSetEntry } from "#project/docs/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `docs` key and the `docs.tags` slot, and contributes the conventional
 * doc tags and the `docs` role field.
 */
export default {
  name: "project/docs",
  batiment: {
    name: "project/docs",
    contributes: {
      fields: [
        {
          name: "docs",
          member: "role",
          async load() {
            const {
              roleDocsSchema,
            } = await import("#project/docs/config/schemas/roleDocsSchema.ts");

            return roleDocsSchema;
          },
        },
      ],
    },
  },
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

declare global {
  namespace Batiment {
    interface RoleFields {
      /**
       * The doc tier of the role's modules, a name of `docs.budgets`: the budget
       * their docs keep to.
       *
       * @default `standard`
       */
      docs: { input: string | undefined; value: string };
    }
  }
}
