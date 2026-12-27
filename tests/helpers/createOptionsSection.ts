import { declareList, declareObject } from "@auaust/nexus/options";

import { declareSection, directorySchema } from "#foundation/options";
import { readInputDirs } from "#project/environments";

const optionsSchema = declareObject(
  {
    dirs: declareList(directorySchema, {
      optional: { value: ["liquid"] },
    }),
  },
  {
    optional: true,
  },
);

/**
 * A section of an environment's options, sitting in `defaults` unless stated.
 */
export function createOptionsSection(defaults: readonly string[]) {
  return declareSection({
    declaration: optionsSchema,
    resolve(input) {
      return {
        dirs: readInputDirs(input) ?? defaults,
        enabled: true,
        roles: [],
        structure: {
          layers: undefined,
          relation: "peers",
          children: undefined,
          purpose: undefined,
          roles: { enable: [] },
          namespaces: {},
          domains: {},
        },
        optOut: [],
        strictness: "loose",
      };
    },
  });
}
