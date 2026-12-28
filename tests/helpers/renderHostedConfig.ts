import { fileURLToPath } from "node:url";

const source = new URL("../../src/tools/metalbrain/", import.meta.url);

const definer = new URL("definer/index.ts", source).href;

const contributions = {
  "agents": fileURLToPath(new URL("agents/entry.ts", source)),
  "agents/rules": fileURLToPath(new URL("agents/rules/entry.ts", source)),
};

/**
 * A `.config/metalbrain.mjs` stating `options`, as source, through engrenage's
 * definer, what engrenage contributes read from its source, not its build.
 */
export function renderHostedConfig(options = "{}"): string {
  return `import { defineMetalbrainConfig } from ${JSON.stringify(definer)};

const config = defineMetalbrainConfig.at(import.meta.url)(${options});

export default {
  ...config,
  host: {
    ...config.host,
    locateExport: (name, path) => {
      return name === "@auaust/engrenage"
        ? (${JSON.stringify(contributions)})[path]
        : config.host.locateExport(name, path);
    },
  },
};
`;
}
