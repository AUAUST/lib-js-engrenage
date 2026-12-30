import { shopifyPrettierPluginLiquid } from "#constants";
import { themeDocsSites } from "#tools/shopify/constants";
import type { Extension } from "#project/config";

/**
 * Active when `@shopify/prettier-plugin-liquid` is installed; formats `.liquid`
 * files and contributes the site of Shopify's docs and the `shopify-theme` preset,
 * whose structure `tools/shopify/theme/preset` applies in each scope selecting it.
 */
export default {
  name: "tools/shopify/theme",
  when: {
    installed: shopifyPrettierPluginLiquid,
  },
  contributes: {
    "agents.sites": themeDocsSites,
    "prettier.plugins": [
      {
        name: shopifyPrettierPluginLiquid,
        files: ["*.liquid"],
        async load() {
          const {
            liquidPlugin,
          } = await import("#tools/shopify/theme/adapters/liquidPlugin.ts");

          return liquidPlugin;
        },
      },
    ],
    "presets": [
      {
        name: "shopify-theme",
        traits: [],
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface Presets {
      "shopify-theme": true;
    }
  }
}
