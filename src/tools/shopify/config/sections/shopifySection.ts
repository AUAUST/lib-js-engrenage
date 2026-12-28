import { declareSection } from "#foundation/options";
import { shopifySchema } from "#tools/shopify/config/schemas/shopifySchema.ts";
import type { ResolvedShopify } from "#tools/shopify/types";

export const shopifySection = declareSection({
  declaration: shopifySchema,
  resolve(_input, _config, reading): ResolvedShopify {
    return reading.resolve(undefined);
  },
});
