import { isDeepStrictEqual } from "node:util";

import { isNode, type Document } from "yaml";

import { flatMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import {
  inlineAliases,
  listAnchoredNodes,
  parseYamlMapping,
} from "#foundation/yaml";
import {
  everyoneCommandName,
  gateCommandName,
  gateHooks,
} from "#tools/lefthook/constants";
import { findLefthookFile } from "#tools/lefthook/operations/findLefthookFile.ts";
import { listGateVariables } from "#tools/lefthook/utils/listGateVariables.ts";
import { renderGateCommand } from "#tools/lefthook/utils/renderGateCommand.ts";
import { loadAgentRuntimes } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";

/**
 * Sets the command at `path` to `command`, or deletes it without one.
 *
 * @returns Whether `document` changed.
 */
function writeCommand(
  document: Document,
  path: readonly [hook: string, list: string, name: string],
  command: unknown,
): boolean {
  const current: unknown = document.getIn(path, true);

  const anchored = listAnchoredNodes(current);

  const value: unknown = isNode(current) ? current.toJSON() : current;

  if (isDeepStrictEqual(value, command) && anchored.size === 0) {
    return false;
  }

  inlineAliases(document, anchored);

  if (command === undefined) {
    document.deleteIn(path);

    return true;
  }

  for (const length of [1, 2]) {
    if (document.getIn(path.slice(0, length)) == null) {
      document.setIn(path.slice(0, length), document.createNode({}));
    }
  }

  document.setIn(
    path,
    document.createNode(command, { aliasDuplicateObjects: false }),
  );

  return true;
}

export async function syncLefthookConfig(config: LoadedConfig) {
  const { resolve, context } = config;

  const file = await findLefthookFile(context.filesystem);

  if (file === undefined) {
    return;
  }

  const content = await context.filesystem.read(file);

  if (content === undefined) {
    return;
  }

  const variables = listGateVariables(
    await resolve("agents"),
    await loadAgentRuntimes(config),
  );

  const document = parseYamlMapping(content, file);

  const targets = flatMap(entries(gateHooks), ([hook, run]) => {
    const commands = renderGateCommand(variables, run);

    return [
      [hook, gateCommandName, commands[gateCommandName]],
      [hook, everyoneCommandName, commands[everyoneCommandName]],
    ] as const;
  });

  let changed = false;

  for (const [hook, name, command] of targets) {
    changed = (
      writeCommand(document, [hook, "commands", name], command) || changed
    );
  }

  if (changed) {
    await context.filesystem.write(file, document.toString());
  }
}
