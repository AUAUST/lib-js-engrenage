import { defineVitestConfig } from "#tools/vitest/index.ts";

export default defineVitestConfig.at(import.meta.url)(
  {
    restoreMocks: true,
  },
  {
    test: {
      maxWorkers: "50%",
    },
  },
);
