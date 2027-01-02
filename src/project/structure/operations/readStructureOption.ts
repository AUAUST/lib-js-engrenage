import { custom, is } from "valibot";

import { isArray, isBoolean, isObject } from "@auaust/toolkit";

import { loadLazy } from "#foundation/modules";
import { discoverDeclaredEnvironment } from "#project/environments";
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

/**
 * Reads an environment's structure option and the layout it selects, its own or
 * its namespace kind's; none for the namespace and domain walk.
 */
export async function readStructureOption(
  config: ConfigResolver,
  name: string,
): Promise<{
  readonly option: NamespaceStructureOption;
  readonly layout: Layout | undefined;
}> {
  const key = `${name}.options`;
  const resolver: Resolver<ConfigContext> = config;

  const option = await resolver.resolve(key);

  if (!is(structureOption, option)) {
    throw new Error(
      `Config key "${key}" resolves to no structure option: it needs \`enabled\` and, when enabled, \`namespaces\`, \`domains\`, \`optOut\` and \`strictness\``,
    );
  }

  return { option, layout: await resolveLayout(config, name, option) };
}
