import { boolean, literal, union } from "valibot";

import { declare } from "@auaust/nexus/options";

export const roleSubpathSchema = declare(union([boolean(), literal("root")]), {
  description: 'Whether the role is a package subpath: each of its files at a domain\'s root as `<domain subpath>/<file name without extension>`, or its barrel with `index` as `<domain subpath>/<role directory>`, from the environment root (`./…`) and every public domain with `true`, from the environment root only with `"root"`. Needs a public role with static `file` names or globs, or `index`.',
  optional: { value: false },
});
