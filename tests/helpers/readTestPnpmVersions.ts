import { parseVersion } from "#project/package/utils/parseVersion.ts";
import { readSharedPnpmRange } from "#project/package/utils/readSharedPnpmRange.ts";

export function readTestPnpmVersions() {
  const { floor } = readSharedPnpmRange();

  const major = parseVersion(floor)?.major;

  if (major === undefined) {
    throw new Error(`engrenage's pnpm floor has no major: ${floor}`);
  }

  if (floor === `${major}.0.0`) {
    throw new Error(
      `engrenage's pnpm floor ${floor} leaves no version below it within its major`,
    );
  }

  return {
    floor,
    previousMajor: `${major - 1}.0.0`,
    belowFloor: `${major}.0.0`,
    latest: `${major}.99.0`,
    nextMajor: `${major + 1}.0.0`,
  };
}
