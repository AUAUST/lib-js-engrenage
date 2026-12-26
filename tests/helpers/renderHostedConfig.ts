import { fileURLToPath } from "node:url";

const source = new URL("../../src/tools/metalbrain/", import.meta.url);

const definer = new URL("definer/index.ts", source).href;

const agentsEntry = fileURLToPath(new URL("agents/entry.ts", source));

/**
 * A `.config/metalbrain.mjs` stating `options`, as source, through engrenage's
 * definer, engrenage's own instructions read from its source, not its build.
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
        ? ${JSON.stringify(agentsEntry)}
        : config.host.locateExport(name, path);
    },
  },
};
`;
}
