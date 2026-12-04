import type { InferInput } from "valibot";

import type { optionsSchema } from "#tools/vitest/config/schemas/optionsSchema.ts";

/**
 * Options of `defineVitestConfig`: `isolate` defaults to `true`, `restoreMocks`
 * to its opposite, each of `plugins` to enabled, and `setupFiles` adds to the
 * files of the `testsetup` role.
 */
export type Options = InferInput<typeof optionsSchema>;
