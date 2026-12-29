import { filter, find, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { typescriptOptionsSchema } from "#batiment/typescript";
import { typescript } from "#constants";
import { validate } from "#foundation/options";
import { readEnvironmentLanguages } from "#project/environments";
import {
  listImportableEnvironments,
  type ImportableEnvironment,
} from "#project/structure";
import { jsxFlavourOptions } from "#tools/typescript/constants";
import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment.ts";
import type { JsonEdit } from "#foundation/json";
import type { ConfigResolver, LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";

type JsxFlavour = keyof typeof jsxFlavourOptions;

async function readJsxFlavour(
  config: ConfigResolver,
  { scope, environment }: ImportableEnvironment,
): Promise<JsxFlavour | undefined> {
  const languages = await readEnvironmentLanguages(
    await config.context.scope(scope),
    environment,
  );

  const language = find(languages, ({ name }) => name === typescript);

  const { tsx } = validate(
    typescriptOptionsSchema,
    language?.options ?? {},
    "TypeScript language options",
  );

  return tsx;
}

/**
 * Resolves the one JSX flavour the program of `environment` checks its own
 * modules and those it may import under.
 *
 * @throws When the environments it may import set different flavours, which one
 * program cannot check together.
 */
async function resolveJsxFlavour(
  config: ConfigResolver,
  environment: string,
): Promise<JsxFlavour | undefined> {
  const importable = await listImportableEnvironments(config, environment);

  const { scopeDir } = config.context;

  const flavours = await awaitAll(
    map(importable, async (entry) => {
      const name = entry.scope === scopeDir
        ? entry.environment
        : `${entry.scope} ${entry.environment}`;

      return [name, await readJsxFlavour(config, entry)] as const;
    }),
  );

  const set = filter(
    flavours,
    (entry): entry is readonly [string, JsxFlavour] => entry[1] !== undefined,
  );

  const distinct = new Set(map(set, ([, flavour]) => flavour));

  if (distinct.size > 1) {
    const listed = map(set, ([name, flavour]) => `${name}: ${flavour}`);

    throw new Error(
      `The ${environment} environment may import modules of environments setting different JSX flavours (${join(listed, ", ")}), which one tsconfig cannot check together`,
    );
  }

  return set[0]?.[1];
}

export async function produceTsconfigJsx(
  config: LoadedConfig,
  { key, scope }: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  if (key === "base") {
    return [];
  }

  const tsx = await resolveJsxFlavour(
    await config.context.scope(scope),
    toTsconfigEnvironment(key),
  );

  const { jsx, jsxImportSource } = tsx === undefined
    ? { jsx: undefined, jsxImportSource: undefined }
    : jsxFlavourOptions[tsx];

  return [
    { path: ["compilerOptions", "jsx"], value: jsx },
    { path: ["compilerOptions", "jsxImportSource"], value: jsxImportSource },
  ];
}
