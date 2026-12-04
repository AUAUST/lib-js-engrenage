import { boolean } from "valibot";

import { declare } from "#foundation/options/index.ts";

export const debugSchema = declare(boolean(), {
  description: [
    "Whether commands report at debug verbosity from their first config load: info reports, the run's timings and the stack of an error and its causes.",
    "Also enabled by the `--debug` flag and by the running program's debug variable, such as `ENGRENAGE_DEBUG=1`; any one of them enables it.",
  ],
  optional: { value: false },
});
