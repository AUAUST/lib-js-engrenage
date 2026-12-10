import { packages } from "#constants";
import { argument, command, option, type CommandDeclaration } from "#nexus/cli";
import { defaultMigrationsPackage } from "#tools/changesets/migrations/constants";
import { scriptsSource } from "#tools/nexus";
import { linkCommand } from "#tools/pnpm/constants";
import { defineToolCommand } from "#workflows/cli";

import pnpm from "#bin/engrenage/pnpm";

const builtins: readonly CommandDeclaration[] = [
  command({
    name: "init",
    description: "Set up engrenage in the project, or add the pieces it is missing.",
    options: [
      option({
        name: "yes",
        type: "boolean",
        short: "y",
        description: "accept every step without asking",
        default: false,
      }),
    ],
    action() {
      return import("#bin/engrenage/actions/init.ts");
    },
  }),
  command({
    name: "sync",
    description: "Update the existing project files that engrenage derives from the config. `engrenage init` creates missing ones.",
    consider: "After changing the config, or adding, renaming or removing a module: either leaves derived files outdated.",
    arguments: [
      argument({
        name: "targets",
        description: "targets to sync, plus every fill target (all by default)",
        optional: true,
        variadic: true,
        choices() {
          return import("#bin/engrenage/actions/syncTargets.ts");
        },
      }),
    ],
    options: [
      option({
        name: "check",
        type: "boolean",
        description: "report outdated files without writing them",
        default: false,
      }),
      () => {
        return import("#bin/engrenage/actions/syncOptions.ts");
      },
    ],
    action() {
      return import("#bin/engrenage/actions/sync.ts");
    },
    parse(targets, { check }, { options }) {
      return [targets, { check, values: options }];
    },
  }),
  command({
    name: "gate",
    description: "Fix and check the changed files: ESLint, Prettier, types, structure, sync, related tests and the configured commands; with --all, check the whole project without fixing anything.",
    consider: "The commit hook runs it on the staged files, so --worktree finds beforehand what a commit of the changes would fail.",
    options: [
      option({
        name: "staged",
        type: "boolean",
        description: "fix and check the staged files, and stage the fixes (default)",
        conflicts: ["worktree"],
      }),
      option({
        name: "worktree",
        type: "boolean",
        description: "fix and check the changes against HEAD and the untracked files",
        conflicts: ["staged"],
      }),
      option({
        name: "everyone",
        type: "boolean",
        description: "run only the fixes and checks every commit must pass, or only the message checks every commit message must pass",
        conflicts: ["worktree"],
      }),
      option({
        name: "message",
        type: "string",
        placeholder: "file",
        description: "check only the commit message stored in a file",
        conflicts: ["staged", "worktree"],
      }),
      option({
        name: "all",
        type: "boolean",
        description: "check the whole project without fixing anything: every step and the configured commands",
        conflicts: ["staged", "worktree", "everyone", "message"],
      }),
      option({
        name: "skip",
        type: "string",
        placeholder: "step",
        description: "with --all, leave out the step or configured command named <step>",
        multiple: true,
        conflicts: ["staged", "worktree", "everyone", "message"],
      }),
    ],
    action() {
      return import("#bin/engrenage/actions/gate.ts");
    },
  }),
  pnpm,
  command({
    name: "run",
    description: "Run a project script: a program a directory of the scripts environment holds, whatever engrenage's own commands are named.",
    consider: "When a task needs a project script: help leaves them out of its listing, and `run --help --plumbing` lists them.",
    subcommands: [scriptsSource()],
  }),
  command({
    name: linkCommand,
    description: "Link a registered repository's installed package to its local checkout without changing tracked files, or list the links with their state.",
    consider: "To run the project against a registered repository's unreleased local changes; an install undoes the links, which --restore repoints.",
    arguments: [
      argument({
        name: "repository",
        description: "registered short name of the repository",
        optional: true,
      }),
      argument({
        name: "directory",
        description: "the repository's local checkout",
        optional: true,
      }),
    ],
    options: [
      option({
        name: "remove",
        type: "string",
        placeholder: "repository",
        description: "restore the installed package of a linked repository",
      }),
      option({
        name: "restore",
        type: "boolean",
        description: "repoint every recorded link at its checkout, after an install",
        default: false,
      }),
    ],
    action() {
      return import("#bin/engrenage/actions/link.ts");
    },
  }),
  command({
    name: "migrations",
    description: "Print each breaking change and migration note of a package's changelog between two of its versions, newest first.",
    consider: "After upgrading a package whose changelog follows engrenage's format: its notes state the changes the upgrade asks of the project.",
    arguments: [
      argument({
        name: "package",
        description: `package whose installed changelog to read (default: ${defaultMigrationsPackage})`,
        optional: true,
      }),
    ],
    options: [
      option({
        name: "from",
        type: "string",
        placeholder: "version",
        description: "print the versions after this one (default: the version sync last upgraded the package from)",
      }),
      option({
        name: "to",
        type: "string",
        placeholder: "version",
        description: "print the versions up to this one, at most the installed one (default: the installed version)",
      }),
    ],
    action() {
      return import("#bin/engrenage/actions/migrations.ts");
    },
  }),
  defineToolCommand({
    name: "tsc",
    aliases: ["typecheck"],
    description: "Check types of every environment the base tsconfig references (those with `check: true`).",
    packageName: packages.typescript,
    binary: "tsc",
    message: "Typechecking...",
    action() {
      return import("#bin/engrenage/actions/tsc.ts");
    },
  }),
  defineToolCommand({
    name: "tsc:dist",
    aliases: ["typecheck:dist"],
    description: "Check the types of the tests against the build output (the tests.dist tsconfig).",
    consider: "The build script `engrenage init` writes runs it after building; alone, it checks output already built.",
    packageName: packages.typescript,
    binary: "tsc",
    message: "Checking the types of the build output...",
    action() {
      return import("#bin/engrenage/actions/tscDist.ts");
    },
  }),
  defineToolCommand({
    name: "vitest",
    description: "Run the tests once; `typecheck` checks their types.",
    consider: "To run the tests a change concerns, given their files.",
    packageName: packages.vitest,
    message: "Running the tests...",
    action() {
      return import("#bin/engrenage/actions/vitest.ts");
    },
  }),
  defineToolCommand({
    name: "vitest:watch",
    description: "Run the tests in watch mode; `typecheck` checks their types.",
    consider: "When iterating on tests interactively: it runs until interrupted, where `vitest` runs once.",
    packageName: packages.vitest,
    action() {
      return import("#bin/engrenage/actions/vitestWatch.ts");
    },
  }),
  defineToolCommand({
    name: "vitest:coverage",
    description: "Run the tests once and report coverage.",
    packageName: packages.vitest,
    message: "Running the tests with coverage...",
    action() {
      return import("#bin/engrenage/actions/vitestCoverage.ts");
    },
  }),
  defineToolCommand({
    name: "vitest:dist",
    description: "Run the tests once against the built output.",
    consider: "The build script `engrenage init` writes runs it after building; alone, it tests output already built.",
    packageName: packages.vitest,
    message: "Running the tests against the build output...",
    action() {
      return import("#bin/engrenage/actions/vitestDist.ts");
    },
  }),
  defineToolCommand({
    name: "tsdown",
    description: "Build the package, loading the config with tsx.",
    consider: "The build script `engrenage init` writes runs it, then checks and tests the output; alone, it only builds.",
    packageName: packages.tsdown,
    action() {
      return import("#bin/engrenage/actions/tsdown.ts");
    },
  }),
  defineToolCommand({
    name: "vite",
    description: "Run Vite.",
    packageName: packages.vite,
  }),
  defineToolCommand({
    name: "eslint",
    aliases: ["lint"],
    description: "Lint the project.",
    consider: "To list the lint errors without fixing them.",
    packageName: packages.eslint,
    message: "Linting...",
    root: true,
    action() {
      return import("#bin/engrenage/actions/eslint.ts");
    },
  }),
  defineToolCommand({
    name: "eslint:fix",
    aliases: ["lint:fix"],
    description: "Fix lint errors and prune unused suppressions.",
    consider: "To fix the lint errors of the files a change touches, given those files.",
    packageName: packages.eslint,
    message: "Fixing lint errors...",
    root: true,
    action() {
      return import("#bin/engrenage/actions/eslintFix.ts");
    },
  }),
  defineToolCommand({
    name: "eslint:suppress",
    aliases: ["lint:suppress"],
    description: "Suppress the remaining lint errors.",
    consider: "Its suppressions let lint pass with those errors unfixed; `eslint:fix` prunes each one whose error is gone.",
    packageName: packages.eslint,
    message: "Suppressing lint errors...",
    root: true,
    action() {
      return import("#bin/engrenage/actions/eslintSuppress.ts");
    },
  }),
  defineToolCommand({
    name: "jscpd",
    description: "Detect duplicated code in the project's code files, outside tests, fixtures and generated files.",
    packageName: packages.jscpd,
    message: "Detecting duplicated code...",
    action() {
      return import("#bin/engrenage/actions/jscpd.ts");
    },
  }),
  command({
    name: "jscpd:new",
    description: "List by name and kind the clones added since a git ref.",
    consider: "To check that a change added no clone, against the ref it started from.",
    arguments: [
      argument({
        name: "ref",
        description: "git ref the clones are compared with",
      }),
    ],
    options: [
      () => {
        return import("#bin/engrenage/actions/jscpdNewOptions.ts");
      },
    ],
    action() {
      return import("#bin/engrenage/actions/jscpdNew.ts");
    },
    parse(reference, _declared, { options }) {
      return [reference, options];
    },
  }),
  defineToolCommand({
    name: "prettier",
    aliases: ["format"],
    description: "Format the given files.",
    consider: "To format files without running a gate, which formats the changed files itself.",
    packageName: packages.prettier,
    action() {
      return import("#bin/engrenage/actions/prettier.ts");
    },
  }),
  defineToolCommand({
    name: "prettier:check",
    description: "Check the formatting of the given files.",
    packageName: packages.prettier,
    message: "Checking formatting...",
    action() {
      return import("#bin/engrenage/actions/prettierCheck.ts");
    },
  }),
  defineToolCommand({
    name: "prettier:all",
    aliases: ["format:all"],
    description: "Format the whole project.",
    consider: "After a formatting convention changes, to reformat every file.",
    packageName: packages.prettier,
    action() {
      return import("#bin/engrenage/actions/prettierAll.ts");
    },
  }),
];

export default builtins;
