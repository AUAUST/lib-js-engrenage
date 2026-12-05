import { declareEnvironmentTsconfig } from "#project/tsconfig";

export const environmentTsconfigSchema = declareEnvironmentTsconfig({
  description: [
    "Options of the tsconfigs that sync writes, one per active instance of the environment in each scope, the root and each workspace, only when its preset has a tsconfig.",
    "`false` manages none.",
  ],
  explain: "`tsconfig.json` in the environment's first directory in each scope, with derived options, for a preset with a tsconfig",
});
