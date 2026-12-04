import { defineVitestConfig } from "#tools/vitest";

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
