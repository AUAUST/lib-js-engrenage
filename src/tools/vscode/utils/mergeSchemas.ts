import { isDeepStrictEqual } from "node:util";

import { array, is, looseObject, optional, string } from "valibot";

import { isArray } from "@auaust/toolkit";
import { assemble, filter, map, toReversed } from "@auaust/toolkit/array";

import {
  applyJsonEdits,
  readJsonValue,
  writeJsonValue,
} from "#foundation/json";
import { jsonIndentation } from "#project/format/constants";
import type { File, Glob } from "#types";

const schemasLocation = ["json.schemas"];

const schemaAssociation = looseObject({
  fileMatch: array(string()),
  url: optional(string()),
});

function groupByUrl(
  schemas: ReadonlyMap<Glob, string>,
  matchers: Iterable<Glob>,
): Map<string, Glob[]> {
  const groups = new Map<string, Glob[]>();

  for (const matcher of matchers) {
    const url = schemas.get(matcher);

    if (url !== undefined) {
      groups.set(url, assemble(groups.get(url), [matcher]));
    }
  }

  return groups;
}

/**
 * Associates each of `schemas`' file patterns with its schema in the text
 * of a settings file: other associations stay, and an entry left without a
 * pattern is dropped.
 */
export function mergeSchemas(
  content: string,
  path: File,
  schemas: ReadonlyMap<Glob, string>,
): string {
  const existing = readJsonValue(content, path, schemasLocation);

  if (!isArray(existing)) {
    return applyJsonEdits(
      content,
      path,
      [
        {
          path: schemasLocation,
          value: map(
            groupByUrl(schemas, schemas.keys()),
            ([url, fileMatch]) => {
              return {
                fileMatch,
                url,
              };
            },
          ),
        },
      ],
      jsonIndentation,
    );
  }

  const placed = new Set<Glob>();

  const kept = map(existing, (entry) => {
    if (!is(schemaAssociation, entry)) {
      return;
    }

    return filter(entry.fileMatch, (matcher) => {
      const url = schemas.get(matcher);

      if (url === undefined) {
        return true;
      }

      if (url !== entry.url || placed.has(matcher)) {
        return false;
      }

      placed.add(matcher);

      return true;
    });
  });

  const missing = groupByUrl(
    schemas,
    filter(schemas.keys(), (matcher) => {
      return !placed.has(matcher);
    }),
  );

  let synced = content;

  const emptied: number[] = [];

  for (const [index, entry] of existing.entries()) {
    const fileMatch = kept[index];

    if (fileMatch === undefined || !is(schemaAssociation, entry)) {
      continue;
    }

    const joined = entry.url === undefined ? undefined : missing.get(entry.url);

    if (
      entry.url !== undefined &&
      joined !== undefined &&
      fileMatch.length > 0
    ) {
      fileMatch.push(...joined);

      missing.delete(entry.url);
    }

    if (fileMatch.length === 0 && entry.fileMatch.length > 0) {
      emptied.push(index);
    } else if (!isDeepStrictEqual(fileMatch, entry.fileMatch)) {
      synced = writeJsonValue(
        synced,
        path,
        [...schemasLocation, index, "fileMatch"],
        fileMatch,
        jsonIndentation,
      );
    }
  }

  for (const [url, fileMatch] of missing) {
    synced = writeJsonValue(
      synced,
      path,
      [...schemasLocation, -1],
      {
        fileMatch,
        url,
      },
      jsonIndentation,
      {
        isArrayInsertion: true,
      },
    );
  }

  for (const index of toReversed(emptied)) {
    synced = writeJsonValue(
      synced,
      path,
      [...schemasLocation, index],
      undefined,
      jsonIndentation,
    );
  }

  return synced;
}
