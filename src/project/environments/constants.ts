import {
  array,
  boolean,
  exactOptional,
  looseObject,
  object,
  optional,
  picklist,
  string,
  union,
  type GenericSchema,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { environmentPresetFields } from "#batiment/environments/constants";
import { namespaceKindFields } from "#batiment/scopes/constants";
import { apiGroups, nodeMajorSchema } from "#project/baseline/constants";
import type { LanguageExtension } from "#batiment/languages";
import type { NamespaceKind, TestVariant } from "#batiment/scopes";
import type { EnvironmentPresetEntry } from "#project/environments/ports";
import type { Execution } from "#project/environments/types";
import type { CommentSyntaxEntry } from "#project/languages";
import type { Directories, Directory, Glob, Globs } from "#types";

export const defaultSourceDirectories = freeze([
  "src",
] as const) satisfies Directories;

export const defaultDataDirectories = freeze([
  "data",
] as const) satisfies Directories;

export const defaultStaticDirectories = freeze([
  "public",
] as const) satisfies Directories;

export const defaultReferenceDirectories = freeze([
  "reference",
] as const) satisfies Directories;

export const defaultTestsDirectories = freeze([
  "tests",
] as const) satisfies Directories;

export const defaultBinDirectories = freeze([
  "bin",
] as const) satisfies Directories;

export const defaultScriptsDirectories = freeze([
  "scripts",
] as const) satisfies Directories;

export const defaultToolingDirectories = freeze([
  ".",
  "tooling",
] as const) satisfies Directories;

export const defaultToolingFiles = freeze([
  "*.config.ts",
  ".*.ts",
  ".config/*.ts",
] as const) satisfies Globs;

export const defaultTestsLocation = "**/*" satisfies Glob;

export const defaultTestsSuffix = ".test" satisfies Glob;

export const defaultTestsFixtures = freeze([
  "**/fixtures/**",
] as const) satisfies Globs;

export const defaultTestsCoverageDirectory = "coverage" satisfies Directory;

export const executionGlobals = freeze([
  "isomorphic",
  "browser",
  "node",
] as const);

export const moduleFormats = freeze(["esm"] as const);

// @debt valibot's schema types hold mutable arrays in their type-only `~types` and `~standard.types` members, so the read-only check is disabled instead of passing on the schema types
/**
 * How an environment executes, as its preset and its registration both state it.
 */
// eslint-disable-next-line batiment/readonly-constants -- the only mutable members are type-only, absent at runtime
export const environmentExecutionFields = freeze({
  execution: optional(
    object({
      globals: exactOptional(picklist(executionGlobals)),
      apis: exactOptional(array(picklist(apiGroups))),
      syntax: exactOptional(union([string(), nodeMajorSchema])),
      module: exactOptional(picklist(moduleFormats)),
    }) satisfies GenericSchema<unknown, Execution>,
  ),
  bundled: optional(boolean()),
});

export const disabledCodeEnvironment = freeze({
  dirs: [],
  generated: [],
  discovered: [],
} as const);

export const testVariants = freeze([
  freeze({
    name: "plain",
    marker: "",
    against: freeze(["source", "dist"] as const),
    through: "public-entries",
  }),
  freeze({
    name: "src",
    marker: ".src",
    against: freeze(["source"] as const),
    through: "internal-aliases",
  }),
  freeze({
    name: "dist",
    marker: ".dist",
    against: freeze(["dist"] as const),
    through: "public-entries",
  }),
] as const) satisfies readonly TestVariant[];

export const testsNamespaceKind = freeze({
  name: "tests",
  level: "enforced",
  structure: "roles",
  layout: "mirror",
  code: "private",
  imports: freeze({
    src: "whole",
    bin: "whole",
    scripts: "whole",
    tooling: "whole",
    data: "whole",
  }),
  variants: testVariants,
} as const) satisfies NamespaceKind;

export const dataNamespaceKind = freeze({
  name: "data",
  level: "enforced",
  inward: "open",
} as const) satisfies NamespaceKind;

export const foreignNamespaceKind = freeze({
  name: "foreign",
  level: "foreign",
} as const) satisfies NamespaceKind;

export const builtinNamespaceKinds = freeze([
  freeze({
    name: "src",
    level: "enforced",
    structure: "domains",
    code: "published",
    imports: freeze({ data: "whole" }),
    inward: "open",
    entries: true,
  } as const),
  testsNamespaceKind,
  freeze({
    name: "bin",
    level: "enforced",
    structure: "roles",
    layout: "commands",
    code: "published",
    imports: freeze({ src: "surface" }),
    inward: "open",
  } as const),
  freeze({
    name: "scripts",
    level: "enforced",
    structure: "domains",
    layout: "programs",
    code: "private",
    imports: freeze({ src: "surface", data: "whole" }),
    inward: "open",
  } as const),
  freeze({
    name: "tooling",
    level: "enforced",
    structure: "domains",
    imports: freeze({ src: "surface" }),
    inward: "open",
  } as const),
  dataNamespaceKind,
  freeze({ name: "static", level: "enforced" } as const),
  freeze({
    name: "reference",
    level: "enforced",
    structure: "domains",
  } as const),
  freeze({ name: "shipped", level: "enforced" } as const),
  foreignNamespaceKind,
] as const) satisfies readonly NamespaceKind[];

// @debt built as frozen data rather than with `createEnvironmentPreset`, since an extension imports statically only its constants, which import no confined util
// @debt the Node presets state no module format, so their tsconfigs keep the base tsconfig's `module` and `moduleResolution` rather than Node's
export const builtinEnvironmentPresets = freeze([
  freeze({
    name: "src",
    tsconfig: true,
    languages: ["typescript"],
    execution: freeze({ globals: "isomorphic", module: "esm" }),
  } as const),
  freeze({
    name: "tests",
    tsconfig: true,
    languages: ["typescript"],
    execution: freeze({ globals: "node" }),
  } as const),
  freeze({
    name: "bin",
    tsconfig: true,
    languages: ["typescript"],
    execution: freeze({ globals: "node" }),
  } as const),
  freeze({
    name: "scripts",
    tsconfig: true,
    languages: ["typescript"],
    execution: freeze({ globals: "node" }),
  } as const),
  freeze({
    name: "tooling",
    tsconfig: true,
    languages: ["typescript"],
    execution: freeze({ globals: "node" }),
  } as const),
  freeze({ name: "data" } as const),
  freeze({ name: "static" } as const),
  freeze({ name: "reference" } as const),
  freeze({ name: "foreign", namespace: foreignNamespaceKind.name } as const),
] as const) satisfies readonly EnvironmentPresetEntry[];

export const builtinLanguageExtension = freeze({
  name: "project/environments",
  contributes: freeze({
    languages: freeze([
      freeze({
        name: "json",
        extensions: freeze([".json"] as const),
      } as const),
    ] as const),
  }),
} as const) satisfies LanguageExtension;

/**
 * JavaScript's comment syntax, its synced blocks set apart by a line break only.
 */
export const javascriptComments = freeze({
  name: "javascript",
  lineComment: "//",
  blockComment: freeze(["/*", "*/"] as const),
  padding: "\n",
} as const) satisfies CommentSyntaxEntry;

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const environmentPresetEntry: StandardSchemaV1 = looseObject({
  ...environmentPresetFields,
  ...environmentExecutionFields,
  tsconfig: optional(boolean()),
  namespace: optional(string()),
});

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const namespaceKindEntry: StandardSchemaV1 = looseObject(
  namespaceKindFields,
);

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const environmentEntry: StandardSchemaV1 = looseObject({
  name: string(),
  title: string(),
  preset: optional(string()),
  owns: optional(array(string())),
});
