import { freeze } from "@auaust/toolkit/object";

import { lefthook, organization } from "#constants";
import { stateDirectory } from "#project/config/constants";
import type { WorkspaceSettings } from "#tools/pnpm/types/WorkspaceSettings";
import type { Directory } from "#types/Directory";
import type { File } from "#types/File";

/**
 * Registry and auth config pnpm reads from the project root.
 */
export const npmrcFile = ".npmrc" satisfies File;

/**
 * Lockfile pnpm writes at the workspace root.
 */
export const lockfile = "pnpm-lock.yaml" satisfies File;

/**
 * Defaults sync adds to `pnpm-workspace.yaml`: build scripts allowed per package,
 * the organization's packages exempt from the release age wait, and installs
 * verified before each run.
 */
export const workspaceSettings = freeze({
  // @debt the pnpm domain lists the build policy of packages other domains install; the step or extension adding a package with a build script should declare its policy, so a new one cannot fail installs with ERR_PNPM_IGNORED_BUILDS
  allowBuilds: freeze({
    "esbuild": true,
    [lefthook]: false,
    "unrs-resolver": true,
  } as const),
  minimumReleaseAgeExclude: freeze([`${organization}/*`] as const),
  verifyDepsBeforeRun: "error",
} as const) satisfies WorkspaceSettings;

/**
 * Command moving a project to the pnpm setup engrenage expects, which pnpm
 * warnings point to.
 */
export const upgradeCommand = "engrenage pnpm upgrade";

/**
 * Obsolete `preinstall` script that the upgrade removes, now that
 * `devEngines` pins pnpm.
 */
export const onlyAllowScript = "npx only-allow pnpm";

// @debt observed from pnpm 12 runs, not from a documented list of what pnpm sets for the binaries it runs
/**
 * What pnpm adds to the environment of a binary it runs: variable prefixes,
 * variable names, and the path segments of its `PATH` entries.
 */
export const pnpmRunVariables = freeze({
  prefixes: ["npm_", "pnpm_"],
  names: ["INIT_CWD", "PNPM_PACKAGE_NAME", "PNPM_SCRIPT_SRC_DIR"],
  binaries: ["node_modules", ".bin"],
} as const);

/**
 * State file recording the local checkouts linked in place of installed packages.
 */
export const linksFile = `${stateDirectory}/links.json` satisfies File;

/**
 * Where pnpm installs a package's dependencies.
 */
export const modulesDirectory = "node_modules" satisfies Directory;

/**
 * Where pnpm links the binaries of a package's dependencies.
 */
export const executablesDirectory = `${modulesDirectory}/.bin` satisfies Directory;

/**
 * Build output of a linked checkout.
 */
export const linkedOutput = "dist" satisfies Directory;

/**
 * Where a linked checkout's build puts the binaries a link exposes.
 */
export const linkedExecutables = `${linkedOutput}/bin` satisfies Directory;

/**
 * Command a linked checkout runs to rebuild the output its link needs.
 */
export const rebuildCommand = "pnpm build";

/**
 * Command relinking each recorded checkout after an install replaced it.
 */
export const restoreLinksCommand = "engrenage link --restore";
/**
 * Command dropping a linked checkout, given its short name.
 */
export const unlinkCommand = "engrenage link --remove";

export { pnpmWorkspaceFile } from "#constants";
