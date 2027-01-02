import { ESLint } from "eslint";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import {
  createRolePreset,
  entry,
  services,
  type Role,
} from "@auaust/engrenage/roles";
import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const operations = createRolePreset({
  name: "operations",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

const bootstrap = createRolePreset({
  name: "bootstrap",
  exports: "named-match",
  effects: "effectful",
});

const handlers = createRolePreset({
  name: "handlers",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

export async function createEffectsLinter({
  effects = "",
  environments = "",
  roles = [],
  devDependencies = {},
  exports = {},
}: {
  effects?: string;
  environments?: string;
  roles?: readonly Role[];
  devDependencies?: Readonly<Record<string, string>>;
  exports?: Readonly<Record<string, string>>;
} = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      devDependencies,
      imports: {
        "#foundation/*": "./src/foundation/*",
        "#project/*": "./src/project/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", environments: { ${environments} }, structure: { effects: { ${effects} } }, src: { roles: ${renderCodeRoles(entry(), operations(), bootstrap(), handlers(), services(), ...roles)}, structure: { layers: ["foundation", "project"] }, exports: ${JSON.stringify(exports)} } };\n`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        allowImportingTsExtensions: true,
        strict: true,
        types: ["node"],
        noEmit: true,
        paths: fromEntries(
          map(entries(exports), ([subpath, file]) => {
            return [`library${subpath.slice(1)}`, [`./${file}`]];
          }),
        ),
      },
      include: ["src"],
    }),
    "node_modules/@types/node/package.json": JSON.stringify({
      name: "@types/node",
      version: "1.0.0",
      types: "index.d.ts",
    }),
    "node_modules/@types/node/index.d.ts": join(
      [
        'declare module "node:fs" { export function readFileSync(): void; }',
        'declare module "node:fs" { export function writeFileSync(): void; }',
        'declare module "node:path" { export function join(): void; }',
        'declare module "node:console" { export function log(): void; }',
        'declare module "node:process" { export const env: Record<string, string | undefined>; export const stderr: { cork(): void; columns: number }; }',
        "declare var packaged: { write(): void };",
        'declare module "*.svg" { const url: string; export default url; }',
      ],
      "\n",
    ),
    "node_modules/my-db/package.json": JSON.stringify({
      name: "my-db",
      version: "1.0.0",
      types: "index.d.ts",
    }),
    "node_modules/my-db/index.d.ts": "export declare function connect(): void;\nexport declare function readFileSync(): void;\nexport default connect;\n",
    "node_modules/valibot/package.json": JSON.stringify({
      name: "valibot",
      version: "1.0.0",
      types: "index.d.ts",
    }),
    "node_modules/valibot/index.d.ts": "export declare function string(): void;\n",
    "src/env.d.ts": "declare const shopify: { i18n: { locale: string } };\n",
    "src/foundation/base/index.ts": 'export { helper } from "#foundation/base/utils/helper.ts";\nexport { act } from "#foundation/base/operations/act.ts";\nexport { define } from "#foundation/base/operations/define.ts";\n',
    "src/foundation/base/operations/define.ts": "/**\n * @confined\n */\nexport function define() {}\n",
    "src/foundation/base/entry.ts": 'export * from "#foundation/base/index.ts";\n',
    "src/foundation/base/utils/helper.ts": "export function helper() {}\n",
    "src/foundation/base/operations/act.ts": "export function act() {}\n",
    "src/foundation/base/bootstrap/boot.ts": "export function boot() {}\n",
    "src/foundation/program/index.ts": 'export default { name: "program" };\n',
    "src/foundation/base/bootstrap/polyfill.ts": "Object.assign(globalThis, { polyfilled: true });\n",
    "src/project/feature/index.ts": "export {};\n",
    "src/project/feature/utils/own.ts": "export function own() {}\n",
    "src/project/feature/utils/index.ts": "export function index() {}\n",
    "src/project/feature/logging/trace.ts": "export function trace() {}\n",
    "src/project/feature/observing/read.ts": "export function read() {}\n",
    "src/project/feature/handlers/run.ts": "export function run() {}\n",
    "src/project/feature/handlers/[id]/run.ts": "export function run() {}\n",
    "src/project/feature/services/store.ts": "export const store = {};\n",
    "src/project/feature/computing/now.ts": "export function now() {}\n",
    "src/project/feature/printing/print.ts": "export function print() {}\n",
    "src/project/feature/inert/none.ts": "export {};\n",
    "src/project/feature/constants.ts": "export const value = 1;\n",
    "src/project/feature/assets/icon.svg": "<svg/>\n",
    "src/project/feature/assets/styles.css": "",
    "src/project/feature/assets/data.unknown": "",
    "src/project/feature/config/featureSchema.ts": "export const value = 1;\n",
    "src/project/feature/config/defineFeatureConfig.ts": "export const value = 1;\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root)),
  });

  return async (
    filePath: string,
    source: string,
    rule: string | undefined = "batiment/import-effects",
  ) => {
    const [result] = await eslint.lintText(source, {
      filePath: project.resolve(filePath),
    });

    return flatMap(
      filter(result?.messages ?? [], ({ ruleId }) => {
        return rule === undefined || ruleId === rule;
      }),
      ({ message, suggestions = [] }) => {
        return [message, ...map(suggestions, ({ desc }) => `suggest: ${desc}`)];
      },
    );
  };
}
