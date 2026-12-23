import {
  array,
  boolean,
  literal,
  number,
  picklist,
  pipe,
  readonly,
  string,
  union,
  type GenericSchema,
} from "valibot";

import { effectCeilingsSchema } from "#batiment/effects";
import { reexportSchema } from "#batiment/roles/config/schemas/reexportSchema.ts";
import { roleExportsSchema } from "#batiment/roles/config/schemas/roleExportsSchema.ts";
import { roleGlobsSchema } from "#batiment/roles/config/schemas/roleGlobsSchema.ts";
import { roleRulesSchema } from "#batiment/roles/config/schemas/roleRulesSchema.ts";
import { roleContractDefaults, roleSurfaces } from "#batiment/roles/constants";
import {
  declare,
  describeDefault,
  globsSchema,
  unset,
} from "#foundation/options";

function describedDefault(value: unknown) {
  return unset(describeDefault({ value }));
}

// @debt `exports`, `reexport`, `surface`, `typeOnly` and `aliases` describe JavaScript modules, not a language-agnostic role, until the language port splits them out (#740, #684)
export function declareRoleContractEntries<Nested>(
  nested: GenericSchema<Nested>,
) {
  return {
    purpose: declare(string(), {
      description: "One line stating what the role holds.",
      optional: { value: undefined },
    }),
    // @debt `debt` is a `tools/metalbrain` concept declared here because batiment's role schema is closed to contributed fields
    // @debt the declaration repeats `batiment/scopes`' `debtSchema`, which sits above roles
    debt: declare(string(), {
      description: "Why the member does not fit the project's Compass, such as the earlier decision it stands on: agents decouple it at each opportunity and never take it as precedent.",
      optional: { value: undefined },
    }),
    file: declare(roleGlobsSchema, {
      description: "Makes the role a file role, matched by these names or globs; a nested role's also match files at its owner's root. `<domain>` stands for the name of the nearest enclosing namespace or domain, `<Domain>` for it in PascalCase, which only a nested role takes.",
      optional: { value: undefined },
    }),
    companions: declare(roleGlobsSchema, {
      description: "Files each module of the role requires, as project-relative paths or globs: `<name>` stands for the module's file name without extension and `<domain>` for the name of the nearest enclosing namespace or domain, `<Name>` and `<Domain>` for them in PascalCase. Lint reports each one no file matches on the module, so a deleted companion is reported once its module is linted again.",
      optional: { value: undefined },
    }),
    accepts: declare(globsSchema, {
      description: "Files a directory role takes, as names or globs.",
      optional: unset("the modules of its environment"),
    }),
    nesting: declare(union([number(), literal("any")]), {
      description: "Whether the role nests and how deep: a depth or `any`.",
      optional: unset(
        `${describeDefault({ value: roleContractDefaults.nesting })}, so the role is flat`,
      ),
    }),
    roles: declare(pipe(array(nested), readonly()), {
      description: "Structured role: the roles it contains, each registered as `<owner>/<name>`, active inside it only and shadowing a root role of the same name there.",
      optional: { value: undefined },
    }),
    categories: declare(boolean(), {
      description: "Semi-structured role: it requires category subdirectories whose names are free.",
      optional: { value: undefined },
    }),
    exports: declare(roleExportsSchema, {
      merge: { kind: "tree" },
      description: [
        "Export style of its TypeScript and JavaScript modules, for runtime values and types apart: `named-match` exports only the file's name and needs it exported, `named` takes named exports, `default` one default export and no named value, `none` no export of the kind.",
        "A string sets both: `named-match` and `named` each axis, `default` the values with no type export. `typeOnly` sets `values` to `none` and accepts no other.",
      ],
      optional: { value: undefined },
    }),
    index: declare(union([boolean(), literal("root")]), {
      description: "Whether a file named like the environment's index file is the role's barrel, re-exporting its modules: in every directory of the role with `true`, only in those the environment root owns with `\"root\"`; elsewhere that file is an ordinary module of the role.",
      optional: describedDefault(roleContractDefaults.index),
    }),
    public: declare(boolean(), {
      description: [
        "Whether its modules are importable one by one from other domains of the project, without going through `index.ts`: a non-public role's modules are reached outside their domain only through its barrels, in apps as in published projects.",
        "Package exports come only from the domain's visibility.",
      ],
      optional: describedDefault(roleContractDefaults.public),
    }),
    subpath: declare(union([boolean(), literal("root")]), {
      description: 'Whether the role is a package subpath: each of its files at a domain\'s root as `<domain subpath>/<file name without extension>`, or its barrel with `index` as `<domain subpath>/<role directory>`, from the environment root (`./…`) and every public domain with `true`, from the environment root only with `"root"`. Needs a public role with static `file` names or globs, or `index`.',
      optional: describedDefault(roleContractDefaults.subpath),
    }),
    reexport: declare(reexportSchema, {
      description: "How the environment's generated root entry re-exports the role's barrel: as a `namespace` named after its directory, `flat`, its names spread among the root's, or both as a list. Only a global role with `index` takes it; unset, the root entry does not re-export the barrel.",
      optional: { value: undefined },
    }),
    collected: declare(boolean(), {
      description: "Whether its public modules stay importable inside sub-domains, without going through their parent domains' surfaces, so one module can collect them all.",
      optional: describedDefault(roleContractDefaults.collected),
    }),
    surface: declare(picklist(roleSurfaces), {
      description: [
        "How other domains reach the public role's modules: `barrel` through the domain's index, `modules` directly, each module listed by no index. Only a public role takes it.",
        "Unset, `modules` for a public role without `file` or `index` in a project without the `published` trait, `barrel` otherwise.",
      ],
      optional: { value: undefined },
    }),
    typeOnly: declare(boolean(), {
      description: "Whether its modules declare and export no runtime value and import only through top-level `import type`, from anything their domain may import and its own modules. Needs the namespace's type imports kept apart from runtime ones as written.",
      optional: describedDefault(roleContractDefaults.typeOnly),
    }),
    stateful: declare(boolean(), {
      description: "Whether its modules keep state across calls of their exports: once invoked, they write state their module declares. Lint reports such a write in any other role; state a module writes only while it evaluates, such as a registry it builds, passes in every role.",
      optional: describedDefault(roleContractDefaults.stateful),
    }),
    aliases: declare(pipe(array(string()), readonly()), {
      description: 'Directory names read as this role, in place of its name: list the name among them to keep reading it (`["utils", "helpers"]` reads both as `utils`).',
      optional: { value: undefined },
    }),
    effects: declare(effectCeilingsSchema, {
      merge: { kind: "tree" },
      description: [
        "The effect ceilings of the role, each a name of `structure.effects.levels`: `{ evaluation, invocation }`, what its modules may do while they evaluate and once what they export is invoked, or a single level setting both; an unset ceiling leaves that position unranked.",
        "A module of a role with an invocation ceiling imports at runtime only bindings declared in roles of that invocation level or purer, and external modules ranked likewise; a role without one imports anything and is imported at runtime only by such roles. Type-only imports are exempt.",
      ],
      optional: { value: undefined },
    }),
    discovered: declare(boolean(), {
      description: "Whether a consumer discovers its files, so they may export defaults.",
      optional: describedDefault(roleContractDefaults.discovered),
    }),
    optIn: declare(boolean(), {
      description: "Whether the role is active only where a structured role or a namespace enables it.",
      optional: describedDefault(roleContractDefaults.optIn),
    }),
    strict: declare(boolean(), {
      description: "Accepts at its root only the files its nested roles' `file` globs name, besides their directories.",
      optional: describedDefault(roleContractDefaults.strict),
    }),
    unique: declare(boolean(), {
      description: "Holds at most one file per owning location, across its `file` globs and accepted files.",
      optional: describedDefault(roleContractDefaults.unique),
    }),
    required: declare(boolean(), {
      description: "Holds at least one file in each owning location: each domain where it is active, each directory of its owner role for a nested file role, each of its directories for a directory role.",
      optional: describedDefault(roleContractDefaults.required),
    }),
    docs: declare(string(), {
      description: "The doc tier of its modules, a name of `docs.budgets`: the budget their docs keep to.",
      optional: describedDefault(roleContractDefaults.docs),
    }),
    rules: declare(roleRulesSchema, {
      merge: { kind: "tree" },
      description: [
        "ESLint rules applied to the role's files only, never to the files of its nested roles.",
        "Each value is a rule entry for a rule already registered; `defineEslintConfig`'s `roleRules` option gives a role its rule modules.",
      ],
      optional: { value: undefined },
    }),
  };
}
