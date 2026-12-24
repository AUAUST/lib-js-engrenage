import type { Reporter } from "@auaust/extendo/reports";

import type { CommandHost, SourceProvider } from "#metalbrain/commands/ports";

/**
 * Metalbrain's answers to its commands, in the projects `provider` finds, one a
 * command names reporting through what `getReporter` answers.
 */
export function createCommandHost(
  provider: SourceProvider,
  getReporter: () => Reporter,
): CommandHost {
  return {
    async loadProject(directory) {
      const {
        createCommandProject,
      } = await import("#metalbrain/commands/adapters/createCommandProject.ts");

      return createCommandProject(
        directory === undefined
          ? await provider.load()
          : await provider.load(directory, {
              reporter: getReporter(),
            }),
      );
    },
    async loadWordCaps() {
      const source = await provider.load(undefined, { validated: false });

      const { wordCaps } = await source.loadAgents();

      return wordCaps;
    },
  };
}
