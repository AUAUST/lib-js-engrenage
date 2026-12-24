import { looseObject, optional } from "valibot";

import { isFunction } from "@auaust/toolkit";
import { cacheAsync } from "@auaust/toolkit/function";
import { fromEntries, keys } from "@auaust/toolkit/object";

import { validate, type WarningContext } from "#foundation/options";
import { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
import { resolveLabels } from "#metalbrain/planning";
import type { MetalbrainConfig } from "#metalbrain/config/apis";
import type { Directory, File } from "#types";

const inputSchema = optional(looseObject({}), {});

const agentNames = keys(metalbrainSchema.entries).filter((name) => {
  return name !== "github" && name !== "host";
});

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
  async function resolve(names: readonly string[]) {
    const values = await Promise.all(
      names
        .filter((name) => name in stated)
        .map(async (name) => {
          return [name, await readValue(name)] as const;
        }),
    );

    return metalbrainSchema.resolve(
      validate(metalbrainSchema.schema, fromEntries(values), file),
      { ...context, repository: undefined },
      file,
    );
  }

  /** @effectful */
  async function validateOptions() {
    await resolve(keys(stated));
  }

  /** @effectful */
  async function loadAgents() {
    const {
      github: _github,
      host: _host,
      ...agents
    } = await resolve(agentNames);

    return agents;
  }

  /** @effectful */
  async function loadGithub() {
    const { github } = await resolve(["github"]);

    return { ...github, labels: resolveLabels(github.labels) };
  }

  /** @effectful */
  async function loadHost() {
    const { host } = await resolve(["host"]);

    return host;
  }

  return {
    root,
    file,
    validate: validateOptions,
    loadAgents,
    loadGithub,
    loadHost,
  };
}
