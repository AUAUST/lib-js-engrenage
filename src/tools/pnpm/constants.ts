import { freeze } from "@auaust/toolkit/object";

import { lefthook, organization } from "#constants";
import { stateDirectory } from "#project/config/constants";
import type { WorkspaceSettings } from "#tools/pnpm/types";
import type { Directory, File } from "#types";

/**
 * Registry and auth config pnpm reads from the project root.
 */
export const npmrcFile = ".npmrc" satisfies File;

/**
 * Lockfile pnpm writes at the workspace root.
 */
export const lockfile = "pnpm-lock.yaml" satisfies File;

/**
 * Resource name of `lockfile`.
 */
export const lockfileResource = "pnpm-lock.yaml";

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

/**
 * Variable pnpm sets, for each binary and script it runs, to the directory
 * pnpm was invoked from.
 */
export const invocationDirectoryVariable = "INIT_CWD";

/**
 * Variable pnpm sets, for each script it runs, to the directory of the package
 * declaring the script, where the script runs.
 */
export const scriptDirectoryVariable = "PNPM_SCRIPT_SRC_DIR";

// @debt observed from pnpm 12 runs, not from a documented list of what pnpm sets for the binaries it runs
/**
 * What pnpm adds to the environment of a binary it runs: variable prefixes,
 * variable names, and the path segments of its `PATH` entries.
 */
export const pnpmRunVariables = freeze({
  prefixes: ["npm_", "pnpm_"],
  names: [
    invocationDirectoryVariable,
    "PNPM_PACKAGE_NAME",
    scriptDirectoryVariable,
  ],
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
 * The dependency specifier linking a package to itself, which makes pnpm
 * link its own bins.
 */
export const selfLinkSpecifier = "link:.";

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
 * Name of the engrenage command managing linked checkouts.
 */
export const linkCommand = "link";

/**
 * Command relinking each recorded checkout after an install replaced it.
 */
export const restoreLinksCommand = `engrenage ${linkCommand} --restore`;

/**
 * Command dropping a linked checkout, given its short name.
 */
export const unlinkCommand = `engrenage ${linkCommand} --remove`;

export { pnpmWorkspaceFile } from "#constants";

/**
 * Install lifecycle scripts, which pnpm runs when the package is installed.
 */
export const installLifecycleScripts = freeze([
  "preinstall",
  "install",
  "postinstall",
  "prepare",
] as const);

/**
 * The commands of pnpm 12 (`pnpm help --all`), each with its aliases:
 * `pnpm <name>` runs the builtin over a script of that name, unless
 * `yieldingBuiltins` lists it.
 */
export const pnpmBuiltins = freeze({
  "access": [],
  "init": [],
  "recursive": ["multi", "m"],
  "add": [],
  "install": ["i"],
  "install-test": ["it"],
  "update": ["up", "upgrade"],
  "outdated": [],
  "audit": [],
  "change": [],
  "version": [],
  "lane": [],
  "bugs": ["issues"],
  "list": ["ls"],
  "ll": ["la"],
  "licenses": ["licences"],
  "why": [],
  "view": ["info", "show", "v"],
  "sbom": [],
  "whoami": [],
  "deprecate": [],
  "undeprecate": [],
  "unpublish": [],
  "star": [],
  "unstar": [],
  "stars": [],
  "dist-tag": ["dist-tags"],
  "ping": [],
  "doctor": [],
  "search": ["s", "se", "find"],
  "rebuild": [],
  "rb": [],
  "pack": [],
  "publish": [],
  "stage": [],
  "remove": ["uninstall", "rm", "un", "uni"],
  "patch": [],
  "patch-commit": [],
  "patch-remove": [],
  "peers": [],
  "set-script": ["ss"],
  "test": ["t", "tst"],
  "run": ["run-script"],
  "tasks": [],
  "pipeline": [],
  "exec": [],
  "dlx": [],
  "create": [],
  "completion": [],
  "start": [],
  "stop": [],
  "restart": [],
  "find-hash": [],
  "runtime": ["rt"],
  "env": [],
  "shim": [],
  "bin": [],
  "clean": [],
  "purge": [],
  "ci": ["clean-install", "ic", "install-clean"],
  "root": [],
  "prefix": [],
  "config": ["c"],
  "get": [],
  "set": [],
  "pkg": [],
  "pack-app": [],
  "store": [],
  "cache": [],
  "cat-file": [],
  "cat-index": [],
  "ignored-builds": [],
  "approve-builds": [],
  "permissions": [],
  "approve": [],
  "link": ["ln"],
  "import": [],
  "dedupe": [],
  "deploy": [],
  "prune": [],
  "fetch": [],
  "unlink": ["dislink"],
  "docs": ["home"],
  "repo": [],
  "self-update": [],
  "setup": [],
  "login": ["adduser"],
  "team": [],
  "owner": ["owners"],
  "logout": [],
  "with": [],
  "edit": [],
  "profile": [],
  "token": [],
  "xmas": [],
  "help": [],
} as const);

/**
 * Builtins of `pnpmBuiltins` that a script of the same name runs through: the
 * builtin runs that script, or the script takes precedence over it. None of
 * their aliases yields.
 */
export const yieldingBuiltins = freeze([
  "test",
  "start",
  "stop",
  "restart",
  "clean",
  "purge",
  "tasks",
] as const);
