import { includes, isNonEmptyArray } from "@auaust/toolkit/array";
import { entries, keys } from "@auaust/toolkit/object";

import type { LoadedConfig } from "#project/config";

/**
 * The options of the `agents` and `github` keys engrenage uses itself, every
 * other being metalbrain's.
 */
const keptOptions = {
  agents: ["attribution", "gate", "instructionFiles", "preferred"],
  github: ["repositories", "testShards", "workflows"],
} as const;

/**
 * Refuses the options of metalbrain's `config` still states, once the project
 * has a metalbrain config of its own.
 *
 * @throws {Error} It states one, named with its new place.
 */
export async function refuseMovedOptions(config: LoadedConfig): Promise<void> {
  const [
    agents,
    github,
  ] = await Promise.all([config.input("agents"), config.input("github")]);

  const moved = entries({ agents, github }).flatMap(([key, input]) => {
    return keys(input ?? {})
      .filter((name) => !includes(keptOptions[key], name))
      .map((name) => {
        const place = key === "agents" ? name : `${key}.${name}`;

        return `\`${key}.${name}\`, now \`${place}\``;
      });
  });

  if (isNonEmptyArray(moved)) {
    throw new Error(
      `${config.context.configFile ?? config.context.root} states options which move to .config/metalbrain.ts: ${moved.join("; ")}`,
    );
  }
}
