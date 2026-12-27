import { boolean, custom, union } from "valibot";

import { declare, declareObject, type Resolution } from "@auaust/nexus/options";
import { isFunction, isNotFunction } from "@auaust/toolkit";

import { validate } from "#foundation/options";
import { defaultDefineTypes } from "#project/config/constants";
import { globalsSchema } from "#project/environments/config/schemas/globalsSchema.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { GlobalsFactory } from "#project/environments/types";
import type { PackageJson } from "#project/package";
import type { Directory, File } from "#types";

export const defineSchema = declareObject(
  {
    types: declare(boolean(), {
      description: "Whether sync declares the `define.values` globals in `env.d.ts` at the root of the first `src.dirs` directory and `build.typed` follows.",
      optional: { value: defaultDefineTypes },
    }),
    values: declare(
      union([globalsSchema, custom<GlobalsFactory>(isFunction)]),
      {
        merge: {
          kind: "tree",
        },
        description: [
          "Compile-time globals, by identifier or dotted path (such as `import.meta.env.NAME`) with a JSON-serializable value, optionally wrapped by `define()` for a type, scope and documentation, or `declare()` for one a build tool's own config sets.",
          "A function receives the `package.json` and the filesystem and returns them.",
          "Those with a value feed the `define` option of tsdown and Vite (hence Vitest) according to their scope; all feed the declarations in `env.d.ts` at the root of the first `src.dirs` directory.",
        ],
        optional: {
          value: {},
        },
        adjust(
          input,
          _fallback,
          {
            context,
          }: Resolution<{
            root: Directory;
            configFile: File | undefined;
            packageJson: PackageJson;
            filesystem: Filesystem;
          }>,
        ) {
          if (isNotFunction(input)) {
            return input;
          }

          const { configFile } = context;

          return validate(
            globalsSchema,
            input({
              packageJson: context.packageJson,
              filesystem: context.filesystem,
            }),
            `define.values of ${configFile ?? context.root}`,
          );
        },
      },
    ),
  },
  {
    optional: true,
  },
);
