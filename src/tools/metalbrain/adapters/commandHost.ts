import type { CommandHost } from "#metalbrain/commands";

/**
 * Engrenage's answers to metalbrain's commands, from the run's config, each
 * loading its code when called.
 */
export const commandHost: CommandHost = {
  async loadProject(directory) {
    const [{ loadRunConfig }, { createCommandProject }] = await Promise.all([
      import("#tools/extendo"),
      import("#tools/metalbrain/adapters/createCommandProject.ts"),
    ]);

    if (directory === undefined) {
      return createCommandProject(await loadRunConfig());
    }

    const [{ getRunContext }, { loadValidatedConfig }] = await Promise.all([
      import("@auaust/extendo"),
      import("#project/config"),
    ]);

    return createCommandProject(
      await loadValidatedConfig(directory, {
        reporter: getRunContext().reporter,
      }),
    );
  },
  async loadWordCaps() {
    const { loadRunConfig } = await import("#tools/extendo");

    const config = await loadRunConfig({ validated: false });

    const { wordCaps } = await config.resolve("agents");

    return wordCaps;
  },
};
