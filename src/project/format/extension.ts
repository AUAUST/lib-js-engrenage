import { formatterEntry } from "#project/format/constants.ts";
import type { Extension } from "#project/config/index.ts";

/**
 * Owns the `format` and `format.formatter` keys and the `format.formatters` slot,
 * which takes one active formatter.
 */
export default {
  name: "project/format",
  owns: {
    slots: {
      "format.formatters": {
        cardinality: "one",
        entry: formatterEntry,
      },
    },
    keys: {
      "format": {
        scope: "project",
        input: "format",
        async load() {
          const {
            formatSection,
          } = await import("#project/format/config/sections/formatSection.ts");

          return formatSection;
        },
      },
      "format.formatter": {
        scope: "project",
        input: "format",
        async load() {
          const {
            formatterSection,
          } = await import("#project/format/config/sections/formatterSection.ts");

          return formatterSection;
        },
      },
    },
  },
} satisfies Extension;
