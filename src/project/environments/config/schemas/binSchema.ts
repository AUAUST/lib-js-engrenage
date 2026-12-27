import { boolean, record, string } from "valibot";

import { declare, declareObject, unset } from "@auaust/nexus/options";

import { omitRolesSchema, rolesSchema } from "#batiment/roles";
import { declareLayout } from "#batiment/scopes";
import { fileSchema } from "#foundation/options";
import { declareCodeEnvironment } from "#project/environments/config/declarers/declareCodeEnvironment.ts";
import {
  defaultBinDirectories,
  disabledCodeEnvironment,
} from "#project/environments/constants";

export const binSchema = declareObject(
  {
    ...declareCodeEnvironment("bin", {
      dirs: defaultBinDirectories,
    }),
    layout: declareLayout(),
    roles: rolesSchema,
    omitRoles: omitRolesSchema,
    entries: declare(record(string(), fileSchema), {
      merge: { kind: "tree" },
      description: [
        "Commands the package exposes, mapped to their entry file.",
        "They feed the tsdown entries and the `bin` field of `package.json`.",
      ],
      optional: unset("the entry files found in the bin directories"),
    }),
    selfLink: declare(boolean(), {
      description: [
        "Whether sync writes the package's `link:.` dependency on itself, through which its own repository runs its commands from source.",
        "`false` removes that link and leaves any other declaration of the package, so the repository runs the commands its dependencies provide, its own published release included.",
      ],
      optional: { value: true },
    }),
  },
  {
    description: [
      "The environment of the command-line entries of the package.",
      "`false` disables it.",
    ],
    optional: true,
    disable: {
      value: {
        ...disabledCodeEnvironment,
        entries: undefined,
        selfLink: true,
      },
    },
  },
);
