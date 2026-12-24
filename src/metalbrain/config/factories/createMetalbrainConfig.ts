import { looseObject, optional } from "valibot";

import { isFunction } from "@auaust/toolkit";
import { cacheAsync, once } from "@auaust/toolkit/function";
import { fromEntries, keys } from "@auaust/toolkit/object";

import {
  declareObject,
  validate,
  type WarningContext,
} from "#foundation/options";
import { hostSchema } from "#metalbrain/config/config/schemas/hostSchema.ts";
import type { MetalbrainConfig } from "#metalbrain/config/apis";
import type { Directory, File } from "#types";

const inputSchema = optional(looseObject({}), {});

/**
 * The `host` key alone, as the hooks reading it on every shell command must not
 * load what the other keys take.
 */
const hostKeySchema = declareObject(
  {
    host: hostSchema,
  },
  {
    optional: true,
  },
);

/** @effectful */
async function loadSchema() {
  const {
    metalbrainSchema,
  } = await import("#metalbrain/config/config/schemas/metalbrainSchema.ts");

  return metalbrainSchema;
}

/**
 * Creates the config `file` exports as `input`, its options warning through
 * `context` as they load.
 *
 * @throws {Error} `input` is no object.
 * @confined
 */
export function createMetalbrainConfig(
  {
    root,
    file,
    input,
  }: {
    readonly root: Directory;
    readonly file: File;
    readonly input: unknown;
  },
  context: WarningContext,
): MetalbrainConfig {
  const stated: Readonly<
    Record<string, unknown>
  > = validate(inputSchema, input, file);

  /** @effectful */
  async function computeValue(name: string): Promise<unknown> {
    const value = stated[name];

    return name !== "host" && isFunction(value) ? await value() : value;
  }

  const readValue = cacheAsync(computeValue);

  /** @effectful */
  async function readValues(names: readonly string[]) {
    const values = await Promise.all(
      names
        .filter((name) => name in stated)
        .map(async (name) => {
          return [name, await readValue(name)] as const;
        }),
    );

    return fromEntries(values);
  }

  /** @effectful */
  async function resolve(names: readonly string[]) {
    const [
      schema,
      values,
    ] = await Promise.all([loadSchema(), readValues(names)]);

    return schema.resolve(
      validate(schema.schema, values, file),
      { ...context, repository: undefined },
      file,
    );
  }

  /** @effectful */
  async function validateOptions() {
    const [
      { schema },
      values,
    ] = await Promise.all([loadSchema(), readValues(keys(stated))]);

    validate(schema, values, file);

    await Promise.all([loadAgents(), loadGithub(), loadExtensions()]);
  }

  /** @effectful */
  const loadAgents = once(async () => {
    const { entries } = await loadSchema();

    const names = keys(entries).filter((name) => {
      return !["github", "extensions", "host"].includes(name);
    });

    const {
      github: _github,
      extensions: _extensions,
      host: _host,
      ...agents
    } = await resolve(names);

    return agents;
  });

  /** @effectful */
  const loadGithub = once(async () => {
    const [{ github }, { resolveLabels }] = await Promise.all([
      resolve(["github"]),
      import("#metalbrain/planning"),
    ]);

    return { ...github, labels: resolveLabels(github.labels) };
  });

  /** @effectful */
  const loadExtensions = once(async () => {
    const { extensions } = await resolve(["extensions"]);

    return extensions;
  });

  /** @effectful */
  async function loadHost() {
    const { host } = hostKeySchema.resolve(
      validate(hostKeySchema.schema, await readValues(["host"]), file),
      context,
      file,
    );

    return host;
  }

  return {
    root,
    file,
    validate: validateOptions,
    loadAgents,
    loadGithub,
    loadExtensions,
    loadHost,
  };
}
