import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const licenseSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<string | undefined> {
    const { optional } = await config.resolve("packageJson");

    return optional.license;
  },
});
