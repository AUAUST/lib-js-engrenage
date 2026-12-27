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
            resolve.conditions = resolve.conditions.filter(
              (condition) => condition !== "development|production",
            );
          }
        },
      },
    ],
    test: {
      testTimeout: 10_000,
      // @debt holds only while metalbrain is linked: Vite transforms a checkout outside `node_modules`, so the configs it imports run through Vite, not Node; remove once metalbrain is installed again, or treat linked packages as installed in every test config
      server: {
        deps: {
          external: [/\/metalbrain\/dist\//u],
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
