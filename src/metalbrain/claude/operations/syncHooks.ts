import { object } from "@auaust/toolkit";
import { defined } from "@auaust/toolkit/object";

import { writeJsonValue, type JsonIndentation } from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import { createHookCommand } from "#metalbrain/claude/utils/createHookCommand.ts";
import { hasHook } from "#metalbrain/claude/utils/hasHook.ts";
import { matchesHookEntry } from "#metalbrain/claude/utils/matchesHookEntry.ts";
import { readHookGroups } from "#metalbrain/claude/utils/readHookGroups.ts";
import { resolveWithin } from "#metalbrain/files";
import type { HookDefinition } from "#metalbrain/claude/types";
import type { HookRoots } from "#metalbrain/runtimes";
import type { Workspace } from "#metalbrain/workspace";
import type { File } from "#types";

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
    return readHookGroups(content, file, path);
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

    if (!hasHook(present, hook, roots)) {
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
