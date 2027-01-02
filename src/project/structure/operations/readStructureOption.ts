import { custom, is } from "valibot";

import { declareObject, type OptionPath } from "@auaust/nexus/options";
import { freeze, isArray, isBoolean, isObject } from "@auaust/toolkit";
import { find, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { declareStructureOptions } from "#batiment/scopes";
import { loadLazy } from "#foundation/modules";
import {
  discoverDeclaredEnvironment,
  listEnvironmentEntries,
  readStructureContext,
} from "#project/environments";
import type { Layout, NamespaceStructureOption } from "#batiment/structure";
import type { Resolver } from "#foundation/options";
import type { ConfigContext, ConfigResolver } from "#project/config";

const domainsLayout = "domains";

// @debt the check covers the fields every structure reads, so the roles, layout and mirror flag a contributed environment resolves are trusted unchecked
const structureOption = custom<NamespaceStructureOption>((value) => {
  if (!isObject(value) || !("enabled" in value) || !isBoolean(value.enabled)) {
    return false;
  }

  return (
    !value.enabled ||
    ("structure" in value &&
      isObject(value.structure) &&
      "optOut" in value &&
      isArray(value.optOut) &&
      "strictness" in value &&
      (value.strictness === "strict" || value.strictness === "loose"))
  );
});

async function resolveLayout(
  config: ConfigResolver,
  environment: string,
  option: NamespaceStructureOption,
): Promise<Layout | undefined> {
  const { kind } = await discoverDeclaredEnvironment(config, environment);

  const selected = (
    (option.enabled ? option.layout : undefined) ?? kind.layout ?? domainsLayout
  );

  if (selected === domainsLayout) {
    return;
  }

  const { registry } = config.context;

  const stated = registry.resolve("layoutDefinitions", selected);

  if (stated.status === "known") {
    const { entry, extension } = stated.contribution;

    if (
      stated.isLeftOut ||
      !(await registry.isActive(extension.name, config))
    ) {
      throw new Error(
        `The layout "${selected}" of environment "${environment}" comes from ${extension.name}, which is inactive or whose layout the project leaves out`,
      );
    }

    return entry;
  }

  const { entry } = await registry.select(
    "layouts",
    selected,
    config,
    `layout of environment "${environment}"`,
  );

  const layout = await loadLazy(entry);

  if (layout.name !== entry.name) {
    throw new Error(
      `The "${entry.name}" layouts contribution loads the "${layout.name}" layout; name the contribution after the layout it loads`,
    );
  }

  return layout;
}

interface StatedStructure {
  /**
   * The config key stating the option.
   */
  readonly key: string;
  /**
   * Where, under `key`, the config states the root namespace.
   */
  readonly root: OptionPath;
  readonly option: NamespaceStructureOption;
}

const structureDefaults = declareObject(declareStructureOptions());

/**
 * The structure option of a namespace an `environments` registration places:
 * every default, its root described by the registration.
 */
async function readRegisteredOption(
  config: ConfigResolver,
  name: string,
): Promise<StatedStructure> {
  const key = "environments";

  const [
    registrations,
    context,
  ] = await awaitAll([config.resolve(key), readStructureContext(config)]);

  const registration = find(registrations, (each) => each.name === name);

  if (registration === undefined) {
    throw new Error(
      `The top-level namespace ${name} has neither a contributed environment nor an \`environments\` registration`,
    );
  }

  const { purpose, debt, contributed = {} } = registration;

  const root = [key, name];

  const {
    structure,
    optOut,
    strictness,
  } = structureDefaults.resolve({}, { context, path: root });

  return {
    key,
    root,
    option: freeze({
      enabled: true,
      structure: freeze({
        ...structure,
        purpose,
        debt,
        contributed,
      }),
      optOut,
      strictness,
    }),
  };
}

async function readContributedOption(
  config: ConfigResolver,
  name: string,
): Promise<StatedStructure> {
  const key = `${name}.options`;
  const resolver: Resolver<ConfigContext> = config;

  const option = await resolver.resolve(key);

  if (!is(structureOption, option)) {
    throw new Error(
      `Config key "${key}" resolves to no structure option: it needs \`enabled\` and, when enabled, \`namespaces\`, \`domains\`, \`optOut\` and \`strictness\``,
    );
  }

  return {
    key,
    root: [name, "structure"],
    option,
  };
}

/**
 * Reads the structure option of a top-level namespace, where the config states
 * it, and the layout it selects, its own or its namespace kind's; none for the
 * namespace and domain walk.
 */
export async function readStructureOption(
  config: ConfigResolver,
  name: string,
): Promise<StatedStructure & { readonly layout: Layout | undefined }> {
  const contributed = await listEnvironmentEntries(config);

  const stated = some(contributed, ({ entry }) => entry.name === name)
    ? await readContributedOption(config, name)
    : await readRegisteredOption(config, name);

  return {
    ...stated,
    layout: await resolveLayout(config, name, stated.option),
  };
}
