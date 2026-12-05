import { produceTsconfigBuildInfo } from "#tools/typescript/operations/produceTsconfigBuildInfo.ts";
import { produceTsconfigExclude } from "#tools/typescript/operations/produceTsconfigExclude.ts";
import { produceTsconfigExtends } from "#tools/typescript/operations/produceTsconfigExtends.ts";
import { produceTsconfigImportExtensions } from "#tools/typescript/operations/produceTsconfigImportExtensions.ts";
import { produceTsconfigInclude } from "#tools/typescript/operations/produceTsconfigInclude.ts";
import { produceTsconfigJsx } from "#tools/typescript/operations/produceTsconfigJsx.ts";
import { produceTsconfigLibrary } from "#tools/typescript/operations/produceTsconfigLibrary.ts";
import { produceTsconfigModule } from "#tools/typescript/operations/produceTsconfigModule.ts";
import { produceTsconfigOutDir } from "#tools/typescript/operations/produceTsconfigOutDir.ts";
import { produceTsconfigPaths } from "#tools/typescript/operations/produceTsconfigPaths.ts";
import { produceTsconfigRootDir } from "#tools/typescript/operations/produceTsconfigRootDir.ts";
import { produceTsconfigSkipLibraryCheck } from "#tools/typescript/operations/produceTsconfigSkipLibraryCheck.ts";
import { produceTsconfigSolution } from "#tools/typescript/operations/produceTsconfigSolution.ts";
import { produceTsconfigTarget } from "#tools/typescript/operations/produceTsconfigTarget.ts";
import { produceTsconfigTypes } from "#tools/typescript/operations/produceTsconfigTypes.ts";
import type { TsconfigProducer } from "#project/tsconfig";

// @debt most producers open with the same `key === "base"` early return; splitting base and environment producers (or declaring which targets a producer applies to) would remove the repeated guard
export const tsconfigProducers: readonly TsconfigProducer[] = [
  produceTsconfigExtends,
  produceTsconfigInclude,
  produceTsconfigExclude,
  produceTsconfigModule,
  produceTsconfigImportExtensions,
  produceTsconfigPaths,
  produceTsconfigSolution,
  produceTsconfigBuildInfo,
  produceTsconfigRootDir,
  produceTsconfigOutDir,
  produceTsconfigSkipLibraryCheck,
  produceTsconfigTarget,
  produceTsconfigLibrary,
  produceTsconfigTypes,
  produceTsconfigJsx,
];
