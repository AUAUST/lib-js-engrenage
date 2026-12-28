import { nonEmpty, pipe, string } from "valibot";

import { declare, declareObject, unset } from "@auaust/nexus/options";

export const shopifySchema = declareObject(
  {
    appConfig: declare(pipe(string(), nonEmpty()), {
      description: [
        "App config `build` uses, by name or file.",
        "Required beside several `shopify.app*.toml`.",
      ],
      optional: unset("the only app config"),
    }),
  },
  {
    optional: true,
  },
);
