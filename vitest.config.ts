import { defineVitestConfig } from "#tools/vitest";

export default defineVitestConfig.at(import.meta.url)(
  {
    restoreMocks: true,
  },
  {
    test: { testTimeout: 10_000 },
  },
);
