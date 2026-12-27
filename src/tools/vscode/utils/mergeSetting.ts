import { isDeepStrictEqual } from "node:util";

import { isArray, isNotArray, isPlainObject, isString } from "@auaust/toolkit";
import { every, findIndex, map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import {
  applyJsonEdits,
  readJsonValue,
  writeJsonValue,
} from "#foundation/json";
import { jsonIndentation } from "#project/format/constants";
import type { SettingEdit } from "#tools/vscode/types";
import type { File } from "#types";

// @debt names the prefix engrenage's lint rules had before 0.32, only to rewrite the entries an earlier sync wrote; remove it once projects have synced
const formerRulePrefix = "auaust/";

function identify(entry: unknown, identifier: string | undefined): unknown {
  if (identifier === undefined) {
    return entry;
  }

  return isPlainObject(entry) ? entry[identifier] : undefined;
}

function isFormerIdentity(existing: unknown, identity: unknown): boolean {
  return (
    isString(existing) &&
    isString(identity) &&
    startsWith(existing, formerRulePrefix) &&
    existing.slice(formerRulePrefix.length) ===
      identity.slice(identity.indexOf("/") + 1)
  );
}

/**
 * Merges a setting into the text of a settings file: a list keeps its entries,
 * its lint rules renamed from their former prefix, and gains those it lacks.
 */
export function mergeSetting(
  content: string,
  path: File,
  { path: location, value, identifier }: SettingEdit,
): string {
  const existing = readJsonValue(content, path, location);

  if (isNotArray(value) || !isArray(existing)) {
    return applyJsonEdits(
      content,
      path,
      [{ path: location, value }],
      jsonIndentation,
    );
  }

  const identities = map(existing, (entry) => {
    return identify(entry, identifier);
  });

  let synced = content;

  for (const entry of value) {
    const identity = identify(entry, identifier);

    const isMissing = every(identities, (existingIdentity) => {
      return !isDeepStrictEqual(existingIdentity, identity);
    });

    if (!isMissing) {
      continue;
    }

    const former = findIndex(identities, (existingIdentity) => {
      return isFormerIdentity(existingIdentity, identity);
    });

    synced = identifier === undefined || former === -1 || !isString(identity)
      ? writeJsonValue(
          synced,
          path,
          [...location, -1],
          entry,
          jsonIndentation,
          { isArrayInsertion: true },
        )
      : writeJsonValue(
          synced,
          path,
          [...location, former, identifier],
          identity,
          jsonIndentation,
        );
  }

  return synced;
}
