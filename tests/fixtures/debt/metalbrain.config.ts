import { defineMetalbrainConfig } from "#tools/metalbrain/definer";

const {
  extensions: _extensions,
  ...config
} = defineMetalbrainConfig.at(import.meta.url)();

export default config;
