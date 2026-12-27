import { filter } from "@auaust/toolkit/array";

import { defineVitestConfig } from "#tools/vitest";

export default defineVitestConfig.at(import.meta.url)(
  {
    restoreMocks: true,
  },
  {
    plugins: [
      {
        name: "published-dependency-builds",
        enforce: "post",
        configEnvironment(_name, { resolve }) {
          if (resolve?.conditions !== undefined) {
            resolve.conditions = filter(
              resolve.conditions,
              (condition) => condition !== "development|production",
            );
          }
        },
      },
    ],
    test: {
      testTimeout: 10_000,
      server: {
        deps: {
          inline: ["@auaust/nexus"],
        },
      },
    },
  },
  async (config) => {
    return {
      test: {
        provide: { sourceExports: await config.resolve("src.exports") },
      },
    };
  },
);
