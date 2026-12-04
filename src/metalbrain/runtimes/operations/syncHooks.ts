import { array, boolean, looseObject, optional, record, string } from "valibot";

import { object } from "@auaust/toolkit";

import { emptyObjectFile } from "#foundation/json/constants.ts";
import {
  readJsonValue,
  writeJsonValue,
  type JsonIndentation,
} from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import { createHookCommand } from "#metalbrain/runtimes/utils/createHookCommand.ts";
import { matchesHookEntry } from "#metalbrain/runtimes/utils/matchesHookEntry.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { HookDefinition } from "#metalbrain/runtimes/types/HookDefinition.ts";
import type { HookRoots } from "#metalbrain/runtimes/types/HookRoots.ts";
import type { File } from "#types/File.ts";

const hooksSchema = optional(
  record(
    string(),
    array(
      looseObject({
        matcher: optional(string()),
        hooks: optional(
          array(
            looseObject({
              command: optional(string()),
              if: optional(string()),
              onFailure: optional(string()),
              async: optional(boolean()),
            }),
          ),
        ),
      }),
    ),
  ),
);

export async function syncHooks(
  {
    filesystem,
    resolve,
  }: {
    filesystem: Filesystem;
    resolve(...paths: string[]): string;
  },
  {
    file,
    hooks,
    markers,
    roots,
    indentation,
  }: {
    file: File;
    hooks: readonly HookDefinition[];
    markers: readonly string[];
    roots: HookRoots;
    indentation: JsonIndentation;
  },
) {
  const path = resolve(file);

  let content = (await filesystem.read(file)) ?? emptyObjectFile;

  function read() {
    return (
      validate(
        hooksSchema,
        readJsonValue(content, path, ["hooks"]),
        `${file} hooks`,
      ) ?? {}
    );
  }

  function remove(location: (string | number)[]) {
    content = writeJsonValue(content, path, location, undefined, indentation);
  }

  function isProduced(
    event: string,
    matcher: string | undefined,
    entry: Parameters<typeof matchesHookEntry>[0],
  ) {
    return hooks.some((hook) => {
      return (
        hook.event === event &&
        hook.matcher === matcher &&
        matchesHookEntry(entry, hook, roots)
      );
    });
  }

  for (const [event, groups] of object.entries(read())) {
    for (let group = groups.length - 1; group >= 0; group--) {
      const { matcher, hooks: entries } = groups[group];

      if (entries === undefined) {
        continue;
      }

      const stale = entries
        .map((entry, index) => {
          return { entry, index };
        })
        .filter(({ entry }) => {
          return (
            markers.some((marker) => {
              return entry.command?.includes(marker) === true;
            }) && !isProduced(event, matcher, entry)
          );
        });

      if (stale.length === 0) {
        continue;
      }

      if (stale.length === entries.length) {
        remove(["hooks", event, group]);

        continue;
      }

      for (const { index } of stale.reverse()) {
        remove(["hooks", event, group, "hooks", index]);
      }
    }

    if (read()[event]?.length === 0) {
      remove(["hooks", event]);
    }
  }

  const present = read();

  for (const hook of hooks) {
    const { event, matcher, args, async, program } = hook;

    const found = present[event]?.some((group) => {
      return (
        group.matcher === matcher &&
        group.hooks?.some((entry) => matchesHookEntry(entry, hook, roots))
      );
    });

    if (!found) {
      content = writeJsonValue(
        content,
        path,
        ["hooks", event, -1],
        {
          matcher,
          hooks: [
            {
              type: "command",
              command: createHookCommand(args, roots, program),
              ...(async === undefined ? {} : { async }),
            },
          ],
        },
        indentation,
        {
          isArrayInsertion: true,
        },
      );
    }
  }

  await filesystem.write(file, content);
}
