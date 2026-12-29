import { role } from "#batiment/roles";
import { factories, utils } from "#project/roles";
import { extension } from "#tools/eslint/roles";
import { defineConfig } from "#workflows/config";

const config = role({
  name: "config",
  purpose: "Everything that configures the domain: its definer, option declarations and sections.",
  strict: true,
  exports: "named-match",
  roles: [
    {
      name: "definers",
      purpose: "The domain's `define…Config` definer.",
      // @debt `defineConfig.ts` matches in every domain only so the `config` domain's definer drops the doubled `Config`
      file: ["define<Domain>Config.ts", "defineConfig.ts"],
      unique: true,
      exports: "named-match",
      effects: { evaluation: "confined", invocation: "effectful" },
    },
    {
      name: "schemas",
      purpose: "Validation schemas of the option declarations.",
      accepts: "*Schema.ts",
      exports: "named-match",
      effects: "confined",
    },
    {
      name: "declarers",
      purpose: "Functions creating option declarations.",
      accepts: "declare*.ts",
      exports: "named-match",
      effects: "confined",
    },
    {
      name: "sections",
      purpose: "Section values the domain contributes to the loaded config.",
      accepts: "*Section.ts",
      exports: "named-match",
      effects: { evaluation: "confined", invocation: "effectful" },
    },
  ],
});

const setup = role({
  name: "setup",
  purpose: "Init steps and sync targets of the domain.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

const presets = role({
  name: "presets",
  purpose: "Presets of the domain's declarations, one per module.",
  exports: { values: "named-match", types: "none" },
  effects: "confined",
});

const plugins = role({
  name: "plugins",
  purpose: "The tool's own plugins, one per module.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

const rules = role({
  name: "rules",
  purpose: "ESLint rules, one per module.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

const conventions = role({
  name: "conventions",
  purpose: "Formatting conventions, discovered by category.",
  categories: true,
  exports: "default",
  // @debt conventions rank effectful because they import section values, which only the creator resolves (#231)
  effects: { evaluation: "confined", invocation: "effectful" },
  index: true,
});

const strictUtils = utils({
  exports: { values: "named-match", types: "none" },
});

/**
 * @provisional Probes whether factories need a function length of their own,
 * which clearing batiment's factories decides (#1469).
 */
const longFactories = factories({
  rules: {
    "engrenage/max-lines-per-function": ["error", { max: 300 }],
  },
});

export default defineConfig({
  preset: "library",
  visibility: "private",
  extensions: ["@auaust/toolkit", "@auaust/extendo"],
  github: {
    testShards: 4,
    lintJob: true,
    repositories: {
      "engrenage": {
        repository: "AUAUST/lib-js-engrenage",
        visibility: "public",
      },
      "toolkit": {
        repository: "AUAUST/lib-js-toolkit",
        visibility: "public",
      },
      "extendo": {
        repository: "AUAUST/lib-js-extendo",
        visibility: "public",
      },
      "metalbrain": {
        repository: "AUAUST/lib-js-metalbrain",
        visibility: "public",
      },
      "nexus": {
        repository: "AUAUST/lib-js-nexus",
        visibility: "public",
      },
      "interscript": {
        repository: "AUAUST/clients-intscr-shopify",
        visibility: "private",
      },
      "admin-bureau": {
        repository: "AUAUST/tools-admin-bureau",
        visibility: "private",
      },
    },
  },
  agents: {
    preferred: ["claude"],
    attribution: false,
    gate: {
      commands: ["pnpm engrenage run pnpm --check"],
    },
  },
  generators: {
    codegen: {
      command: "pnpm engrenage run codegen",
      inputs: [
        "src/**",
        "scripts/codegen/**",
        ".config/engrenage.ts",
        "package.json",
        "pnpm-lock.yaml",
      ],
      outputs: [
        "src/project/baseline/editions/constants.ts",
        "data/apis/**/*.d.ts",
        "data/schemas/*.schema.json",
        "src/tools/eslint/types/Rules.ts",
        "src/tools/eslint/types/rules/*.ts",
        "src/tools/eslint/defaults/types/EngrenageRules.ts",
        "src/batiment/typescript/lint/types/BatimentRules.ts",
        "src/workflows/config/types/ConfigInput.ts",
        // @debt the config input types are listed one by one: their names come from the config schemas' export names, which no glob matches apart from the hand-written `ObjectInput.ts`
        "src/batiment/roles/types/RoleInput.ts",
        "src/batiment/scopes/types/DomainInput.ts",
        "src/batiment/scopes/types/NamespaceInput.ts",
        "src/project/build/types/BuildInput.ts",
        "src/project/cache/types/CacheInput.ts",
        "src/project/docs/types/DocsInput.ts",
        "src/project/environments/types/AliasesInput.ts",
        "src/project/environments/types/BinInput.ts",
        "src/project/environments/types/DataInput.ts",
        "src/project/environments/types/DefineInput.ts",
        "src/project/environments/types/RuntimeInput.ts",
        "src/project/environments/types/ScriptsInput.ts",
        "src/project/environments/types/SourceInput.ts",
        "src/project/environments/types/StaticInput.ts",
        "src/project/environments/types/TestsInput.ts",
        "src/project/environments/types/ToolingInput.ts",
        "src/project/format/types/FormatInput.ts",
        "src/project/limits/types/LimitsInput.ts",
        "src/project/presets/types/TraitsInput.ts",
        "src/project/config/types/BuiltinExtensionName.ts",
        "src/project/structure/types/StructureInput.ts",
        "src/project/tsconfig/types/TypescriptInput.ts",
        "src/project/workspaces/types/WorkspacesInput.ts",
        "src/tools/git/types/GitInput.ts",
        "src/tools/github/types/GithubInput.ts",
        "src/tools/metalbrain/types/AgentsInput.ts",
        "src/tools/prettier/types/PrettierInput.ts",
        "src/tools/vscode/types/VscodeInput.ts",
      ],
    },
  },
  tests: {
    mirror: true,
    roles: [longFactories, config, plugins, conventions],
    structure: {
      purpose: "Vitest suites run in Node against the source and the built package, mirroring the namespaces they test.",
    },
  },
  typescript: {
    tsconfig: {
      extends: ["./data/tsconfig/library.json"],
    },
  },
  environments: {
    src: {
      execution: { globals: "node", syntax: 24 },
    },
  },
  src: {
    roles: [
      longFactories,
      extension(),
      strictUtils,
      config,
      setup,
      plugins,
      conventions,
      rules,
      presets,
    ],
  },
  scripts: {
    roles: [longFactories, strictUtils],
  },
  tooling: {
    roles: [longFactories, strictUtils, rules],
  },
  data: {
    exports: {
      "./effects/*.json": "data/effects/*.json",
      "./apis/*": "data/apis/*.d.ts",
      "./metalbrain/rules/*.md": "data/metalbrain/rules/*.md",
      "./metalbrain/sections/*.md": "data/metalbrain/sections/*.md",
      "./package.json": "package.json",
      "./github/workflows/*.yml": "data/github/workflows/*.yml",
      "./tsconfig/*.json": "data/tsconfig/*.json",
      "./schemas/*.json": "data/schemas/*.json",
    },
  },
});
