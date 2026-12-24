import { array, boolean, looseObject, optional, record, string } from "valibot";

import { object } from "@auaust/toolkit";
import { defined } from "@auaust/toolkit/object";

import {
  readJsonValue,
  writeJsonValue,
  type JsonIndentation,
} from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import { validate } from "#foundation/options";
import { createHookCommand } from "#metalbrain/claude/utils/createHookCommand.ts";
import { matchesHookEntry } from "#metalbrain/claude/utils/matchesHookEntry.ts";
import { resolveWithin } from "#metalbrain/files";
import type { HookDefinition } from "#metalbrain/claude/types";
import type { HookRoots } from "#metalbrain/runtimes";
import type { Workspace } from "#metalbrain/workspace";
import type { File } from "#types";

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
  { root, filesystem }: Workspace,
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
  const path = resolveWithin(root, file);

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
              ...defined({ async }),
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
