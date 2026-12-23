import { isArray, isString } from "@auaust/toolkit";
import { flatMap, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { validate } from "#foundation/options";
import { everyName } from "#nexus/extensions/constants";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
import type { StatedChoice } from "#nexus/extensions";
import type {
  Extension,
  ExtensionChoices,
  ExtensionOption,
  ExtensionsOption,
  ListedExtensions,
  RawConfig,
} from "#project/config/types";
import type { PackageName } from "#types";

interface Listed {
  readonly option: Extension | PackageName | ExtensionChoices;
  readonly path: string;
}

// @debt toolkit's `isArray` narrows to `any[]`, which a readonly list is not assignable to, so a local guard restates it
function isExtensionList(
  option: ExtensionOption | ExtensionsOption,
): option is readonly ExtensionOption[] {
  return isArray(option);
}

function isExtension(option: Listed["option"]): option is Extension {
  return !isString(option) && isString(option.name);
}

function flatten(
  option: ExtensionOption | ExtensionsOption,
  path: string,
): readonly Listed[] {
  if (!isExtensionList(option)) {
    return [{ option, path }];
  }

  return option.flatMap((nested, index) => {
    return flatten(nested, `${path}[${index}]`);
  });
}

/**
 * What the config input, from `source`, lists in `extensions` and takes of each
 * library; a choice lists the package it names unless already registered.
 *
 * @throws {Error} The input is malformed, or two choices state one library.
 */
export function readExtensions(
  raw: RawConfig,
  {
    source,
    builtins,
  }: {
    source: string;
    builtins: readonly Extension[];
  },
): ListedExtensions {
  const listed = flatten(
    extensionsSchema.resolve(
      validate(
        extensionsSchema.schema,
        raw.extensions,
        `extensions config in ${source}`,
      ),
      undefined,
      "extensions",
    ),
    "extensions",
  );

  const registered = new Set<string>(map(builtins, ({ name }) => name));

  for (const { option } of listed) {
    if (isString(option)) {
      registered.add(option);
    } else if (isExtension(option)) {
      registered.add(option.name);
    }
  }

  const choices = new Map<string, StatedChoice>();
  const findings: string[] = [];

  const extensions = flatMap(
    listed,
    ({ option, path }): readonly (Extension | PackageName)[] => {
      if (isString(option) || isExtension(option)) {
        return [option];
      }

      return flatMap(entries(option), ([name, choice]) => {
        if (choice === undefined) {
          return [];
        }

        const statement = `${path}["${name}"]`;

        const first = choices.get(name);

        if (first !== undefined) {
          findings.push(
            `${first.statement} and ${statement} both state what to take of "${name}"; join them in one`,
          );

          return [];
        }

        choices.set(name, { statement, choice });

        return name === everyName || registered.has(name) ? [] : [name];
      });
    },
  );

  if (isNonEmptyArray(findings)) {
    throw new Error(
      `Invalid extensions config in ${source}:\n${findings.join("\n")}`,
    );
  }

  return { extensions, choices };
}
