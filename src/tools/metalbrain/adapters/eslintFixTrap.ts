import type { BinaryTrap } from "@auaust/metalbrain/runtimes";

const command = "eslint:fix";

/**
 * The trap of `engrenage eslint:fix` run without files.
 */
export const eslintFixTrap: BinaryTrap = {
  words: [command],
  async load() {
    const {
      createEslintFixFinder,
    } = await import("#tools/metalbrain/adapters/createEslintFixFinder.ts");

    return createEslintFixFinder(command);
  },
};
