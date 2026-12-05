# @auaust/engrenage

## 0.22.4

### Patch Changes

- [`6c96561`](https://github.com/AUAUST/lib-js-engrenage/commit/6c96561d0e4936412af60e5d2dbcd095f4be12cd) Thanks [@apademide](https://github.com/apademide)! - - Add `--since <when>` and `--until <when>` to every metalbrain `list` and `search` command, keeping entries created at or after, or at or before, a duration back from now or an ISO 8601 date or date-time

## 0.22.3

### Patch Changes

- [`512817f`](https://github.com/AUAUST/lib-js-engrenage/commit/512817f9f15bc09ba68c313c5e0e6b6883ab1322) Thanks [@apademide](https://github.com/apademide)! - - List the files of discovered roles where the structure walk classifies them, opt-in roles a namespace enables included, in the `files.discovered` scope

- [`d479be5`](https://github.com/AUAUST/lib-js-engrenage/commit/d479be50a9ddefb752903f7876aa46ce7098857f) Thanks [@apademide](https://github.com/apademide)! - - Point code consumers run by importing it, in the `auaust/index-declarations` and `auaust/import-effects` messages, to an effectful-evaluation role exposed through `src.exports` as a package subpath

## 0.22.2

### Patch Changes

- [`1c1a142`](https://github.com/AUAUST/lib-js-engrenage/commit/1c1a1429e7e899bd4183ac5e285649182c8746a7) Thanks [@apademide](https://github.com/apademide)! - - Lint each file by the opt-in roles its enclosing namespaces enable, as the structure map classifies it
  - Expose the roles classifying each walked directory as `rolesIn` on each namespace structure

- [`44f6a28`](https://github.com/AUAUST/lib-js-engrenage/commit/44f6a2819d2bb7ed12fa21ee9973b62a5489f547) Thanks [@apademide](https://github.com/apademide)! - - Treat the `shopify.d.ts` the Shopify CLI writes anywhere in an extension as generated in the `shopify-app` preset, such as `src/shopify.d.ts` beside the tsconfig stub sync writes there

## 0.22.1

### Patch Changes

- [`9017753`](https://github.com/AUAUST/lib-js-engrenage/commit/9017753866c26cb65a766b959a47b5ffddc731aa) Thanks [@apademide](https://github.com/apademide)! - - Add `qualified` to a namespace directory's `.namespace.json`, addressing everything it holds under its directory name in aliases, domain identities, config keys and export subpaths
  - Fail with `qualified-address-collision` when a member of another directory is addressed like a qualified directory
  - Compare entry references by namespace as well as domain

- [`529848c`](https://github.com/AUAUST/lib-js-engrenage/commit/529848c28599a0f9ac63c8a15a9e2a2e437adaa7) Thanks [@apademide](https://github.com/apademide)! - - Fail with `shared-structure-path` when unqualified directories of one namespace hold a root role directory or any other top-level directory of the same name
  - Fail alias resolution with the structure's `shared-structure-path` and `qualified-address-collision` diagnostics instead of a raw alias collision
  - Skip the import cycle search and the alias listing of `batiment map` while the structure holds such a collision
  - Fail alias resolution naming both files, and pointing to `qualified`, when unqualified directories of one namespace hold root files of the same alias stem

## 0.22.0

### Minor Changes

- [`3c87565`](https://github.com/AUAUST/lib-js-engrenage/commit/3c875657c2845070379a1146e51eb03f6cf40e5b) Thanks [@apademide](https://github.com/apademide)! - - Generate an exact `#` subpath import for each domain index and each role barrel the `index` role option generates, `"#tools/typescript": "./src/tools/typescript/index.ts"`, beside the pattern imports
  - Rewrite a `#…/index.ts` specifier that has an exact subpath import to that import, `#tools/typescript`, through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`
  - Resolve `#` specifiers through exact subpath imports before patterns, as Node does

- [`4941b95`](https://github.com/AUAUST/lib-js-engrenage/commit/4941b9539534319d2641b66926e65ac76f071065) Thanks [@apademide](https://github.com/apademide)! - - Generate an exact `#` subpath import without extension for each file whose name a file role fixes below a namespace's top-level directories, such as `constants.ts`, `extension.ts`, `executable.ts`, `program.ts` or a `define<Domain>Config.ts` definer: `"#tools/typescript/constants": "./src/tools/typescript/constants.ts"`
  - Rewrite a specifier naming such a file with its extension, `#tools/typescript/constants.ts`, to its exact subpath import through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`

- [`b188c90`](https://github.com/AUAUST/lib-js-engrenage/commit/b188c908dcd42997d04b1f0edc280ad36607afc8) Thanks [@apademide](https://github.com/apademide)! - - Generate a type-only barrel in each `types`, `ports` and `apis` role directory, `src/types/index.ts` included, importable through its exact `#` subpath import, `#tools/typescript/types` or `#types`
  - Re-export a role's subdirectory barrels from its barrel as a namespace only when the role declares `categories`, otherwise flat, `export type` in a type-only role
  - Fill a `@barrel <role>` block with one re-export of the role's own barrel when its directory holds one
  - Rewrite an import of a module in a type-only role's directory or its subdirectories to that role's barrel, outside the directory, through the `auaust/import-type-barrels` lint rule and its autofix, so `import-x/no-duplicates` merges them: run `engrenage sync`, then `engrenage eslint:fix`

## 0.21.0

### Minor Changes

- [`3ea1c8e`](https://github.com/AUAUST/lib-js-engrenage/commit/3ea1c8e2d2287ee1bedf597c3a212e7baecb9477) Thanks [@apademide](https://github.com/apademide)! - - Map each generated `#` directory alias to its directory, `"#ui/*": "./admin/ui/*"`, and each file alias to its file, without `types`, `engrenage` or extensionless `default` targets, so Node and bundlers setting no custom condition resolve them
  - Require `#` specifiers to name their module's file with its extension, `#ui/components/FileRouter.tsx`, through the `auaust/import-extensions` lint rule and its autofix: run `engrenage sync`, then `engrenage eslint:fix`, adding the extension by hand in modules `eslint:fix` loads itself, such as the engrenage config, and outside code, such as the `package.json` `prettier` field
  - Set `allowImportingTsExtensions` and `noEmit` in the base tsconfig

- [`ab72a47`](https://github.com/AUAUST/lib-js-engrenage/commit/ab72a4709332effb4221672ff8cb4e0d3ff3d892) Thanks [@apademide](https://github.com/apademide)! - - Stop resolving engrenage's programs, scripts and executables under the `engrenage` condition, which generated `#` aliases no longer set, so `node -C engrenage` no longer changes resolution
  - Remove `nodeCondition` from `@auaust/engrenage/constants`
  - Remove the `conditions` option of `directorySource`

### Patch Changes

- [`1c932ac`](https://github.com/AUAUST/lib-js-engrenage/commit/1c932ac24b22acbc91570f71671ef3a27d8724ed) Thanks [@apademide](https://github.com/apademide)! - - Write in each directory an environment is placed on below a scope root a `tsconfig.json` extending that environment's tsconfig, so tools reading only the nearest `tsconfig.json`, such as esbuild, apply its settings; run `pnpm engrenage sync` to create them
  - Leave those `tsconfig.json` files out of a published package's `files`

## 0.20.1

### Patch Changes

- [`579af81`](https://github.com/AUAUST/lib-js-engrenage/commit/579af8115318588e56c80f0f664ba5ac3939401a) Thanks [@apademide](https://github.com/apademide)! - - Print record details for people as an aligned field body: content wrapped to the terminal, then sites joined per file and one dated line folding `created` and taps
  - Show times relative then dated, backtick spans in the accent color and item titles in bold in human output
  - Add field bodies, `time` spans and their helpers to the reports surface

- [`7d0a71f`](https://github.com/AUAUST/lib-js-engrenage/commit/7d0a71f24768e543c6828da57446747f9018f4a9) Thanks [@apademide](https://github.com/apademide)! - - Add `--full` to `metalbrain backlog list` and each log's `list`, printing the listed entries as `show` prints them
  - Deepen human trees by two columns per level
  - Draw human tree branches without rules, each heading's and record ID's children aligned under its text

- [`5f9032b`](https://github.com/AUAUST/lib-js-engrenage/commit/5f9032b5c06ed5c979958ed6f39a5034b3c42878) Thanks [@apademide](https://github.com/apademide)! - - Print `--help` for people as a tree: each command's usage, then its arguments and options as aligned fields with wrapped descriptions and dim qualifiers
  - Fold the run options under a command's help to one line, listing them in full with the usage legend at the program's root

- [`234dd63`](https://github.com/AUAUST/lib-js-engrenage/commit/234dd634203e8f7210ff8e4142349ea618b4991c) Thanks [@apademide](https://github.com/apademide)! - - Inset human output by one space and frame it with a blank line before and after
  - Paint titles and tree group headings in human output as bold badges on a colored background
  - Set tree group headings in human output apart by gap lines
  - Branch every level of human trees, record IDs drawn as gray badges
  - Add the optional `heading` flag and `tag` identifier to `TreeNode` and the optional `finish` method to `Printer`
  - Report record kinds and categories in JSON output as heading nodes without a trailing colon, and record IDs as node tags apart from their text

- [`f0ca6c3`](https://github.com/AUAUST/lib-js-engrenage/commit/f0ca6c3204813433dcad7d554c0431e10acad856) Thanks [@apademide](https://github.com/apademide)! - - Apply run options given after `--help` or `--version`, such as `--output`

## 0.20.0

### Minor Changes

- [`e52f45c`](https://github.com/AUAUST/lib-js-engrenage/commit/e52f45c318e2b36f59c69751e76183cb576e7597) Thanks [@apademide](https://github.com/apademide)! - - Key command option values by their names in camelCase, `--duplicate-of` as `duplicateOf`
  - Accept directories, `<path>:<start>-<end>` ranges, issues and whole repositories as backlog sites, storing issues as `<owner>/<repo>#<n>`
  - Accept the category of `metalbrain backlog list` and the category and title of `metalbrain backlog add` as arguments or options
  - Name the flag to repeat when a value follows a list option's value

- [`25775b0`](https://github.com/AUAUST/lib-js-engrenage/commit/25775b08b3b33dab12ee7ba776ced85809357690) Thanks [@apademide](https://github.com/apademide)! - - Pass a gate step's changes to its `GateRun` as one `GateChanges` value, `{ files, removed }`, exported from `@auaust/engrenage/extensions`
  - Show again the warnings of the passing gate run whose stamp a later run reuses

- [`c8fdad1`](https://github.com/AUAUST/lib-js-engrenage/commit/c8fdad1a2792c3d49fea169954853f410616034e) Thanks [@apademide](https://github.com/apademide)! - - Apply the `debug` config key from the run's first config load, so `debug: true` also prints info reports and the run's timings, not only a failure's stack
  - Resolve the config once per CLI run, every command of a chain and the failure report reading it
  - Give the run context a `run` shared by every invocation of a chain, holding the run's reporter, `enableDebug` and `read`, which holds each `RunSlot`'s value once per run
  - Pass the run context to `RunSettings.resolveDebug`, which now settles the level through `run.enableDebug` instead of returning it

- [`48cf2df`](https://github.com/AUAUST/lib-js-engrenage/commit/48cf2df34c83e3f2dddd0913c445286adfb272cd) Thanks [@apademide](https://github.com/apademide)! - - Stop adding `--typecheck` to `engrenage vitest`, `vitest:watch`, `vitest:dist` and the gate's Vitest check, leaving type errors to `engrenage typecheck`
  - Warn in `engrenage typecheck` and the gate when no check types the tests environment's files

### Patch Changes

- [`7169293`](https://github.com/AUAUST/lib-js-engrenage/commit/7169293c1ef99bdf5fc2839d6a28f3031de85995) Thanks [@apademide](https://github.com/apademide)! - - Name the line listing the missing module in the stale-barrel error, not the first line naming a module of that name
  - Report the loaders and layers failing on one cause, an invalid config included, in one warning naming each
  - Name the extensions and scripts loaders in their errors, and let a command loader take a `label` naming it
  - Print a command's help when one of its layers fails, warning for that layer
  - Fail on a run option given twice in one invocation with different values

- [`3b2e39b`](https://github.com/AUAUST/lib-js-engrenage/commit/3b2e39b5c99fd05133a37e6c12a8be9ef5c1d692) Thanks [@apademide](https://github.com/apademide)! - - Accept a draft as `<slug>`, `new-<slug>` or `#{new-<slug>}` in `metalbrain planning issue check` and `publish`
  - Refuse a slug made only of digits in `metalbrain planning issue create`
  - Print the issue's gist before its comments in `metalbrain planning issue read --comments`
  - Judge **Provides** lines in `publish` against the local drafts `check` reads
  - Skip **Provides** lines whose plan is not local in `check` and `publish`, printing an info line naming the issue it is above

- [`3a97ed3`](https://github.com/AUAUST/lib-js-engrenage/commit/3a97ed30391290ed376e82d49917dc747e1275f5) Thanks [@apademide](https://github.com/apademide)! - - Print the entries `metalbrain show` finds and list the IDs naming no open entry, without failing
  - Add `tap` and `merge` to the `pending` log
  - Remove optional log fields with `<log> update <id> --unset <field>`
  - Name an unknown command before the options following it
  - Record agent runs whose thoroughness state file is unreadable, warning with the file in `metalbrain agents stats`

- [`234dd63`](https://github.com/AUAUST/lib-js-engrenage/commit/234dd634203e8f7210ff8e4142349ea618b4991c) Thanks [@apademide](https://github.com/apademide)! - - Inset human output by two spaces and frame it with a blank line before and after
  - Paint titles and tree group headings in human output as bold badges on a colored background
  - Set tree group headings in human output apart by gap lines, each joined to its branch by a rule
  - Branch every level of human trees, record IDs drawn as gray badges
  - Add the optional `heading` flag and `tag` identifier to `TreeNode` and the optional `finish` method to `Printer`
  - Report record kinds and categories in JSON output as heading nodes without a trailing colon, and record IDs as node tags apart from their text

- [`038a3e2`](https://github.com/AUAUST/lib-js-engrenage/commit/038a3e2c31611342fa9f5ea8c71ef2ef0153704e) Thanks [@apademide](https://github.com/apademide)! - - Resolve the paths, directories and globs given to tool commands from the directory the command was invoked from, a package script's included
  - Skip the paths that match no file in `eslint:fix`, `prettier` and `prettier:check`
  - Fail on a command group's own option given before its subcommand instead of ignoring it

- [`18054bb`](https://github.com/AUAUST/lib-js-engrenage/commit/18054bb6f3871c990e3579b5c08525b2b904649c) Thanks [@apademide](https://github.com/apademide)! - - Show every test's console output in `engrenage vitest`, `vitest:watch`, `vitest:coverage` and `vitest:dist` unless `--silent` is given

## 0.19.0

### Minor Changes

- [`c07023a`](https://github.com/AUAUST/lib-js-engrenage/commit/c07023a2165e123e63a816d9d53146624eb6bcac) Thanks [@apademide](https://github.com/apademide)! - - Keep a plan's re-split log in one comment on the plan, which each publish extends, instead of its **Re-split log** section
  - Record each publish of a plan from another repository in the plan's external-write log comment
  - Read a planning log by name with `planning issue read <plan> <log>`, and list a plan's logs in its gist

### Patch Changes

- [`294d29e`](https://github.com/AUAUST/lib-js-engrenage/commit/294d29ef383c2e2b9414f9f1173895bb4356a13c) Thanks [@apademide](https://github.com/apademide)! - - Judge a bypassed `gh api` issue or comment write against the issue contract and word caps when its text comes from `-f` or `-F` field values, `-F body=@<file>` included, refusing only `--input` and GraphQL text writes
  - Judge a write through a path-qualified `gh`, such as `/opt/homebrew/bin/gh`, as through `gh`
  - Measure a body file's text against the word caps instead of the command's
  - Name the `gh` call in each `GithubWrite` through its `label`
  - Read option values attached to their short flag, such as `-fbody=…`, `-XPATCH` or `-b"…"`, when judging a bypassed issue write

- [`8da408a`](https://github.com/AUAUST/lib-js-engrenage/commit/8da408af2e6e806eb624f89eefb5ab1a7d24cff4) Thanks [@apademide](https://github.com/apademide)! - - Cache each issue comment as a Markdown file of its own, named by its id, and print each comment's id and file with `metalbrain planning issue read --comments`

- [`c904ee3`](https://github.com/AUAUST/lib-js-engrenage/commit/c904ee38eaa11e70ca8172ab20f87e7ff8b7512a) Thanks [@apademide](https://github.com/apademide)! - - Refuse direct `gh` issue reads and writes in the Claude guard, `gh api` and GraphQL forms included, naming the `metalbrain planning issue` command to use or that the user performs it
  - Let a `gh` call prefixed with `METALBRAIN_ISSUE_BYPASS=<failed command>` past that refusal, still checking its body against the issue contract and word caps
  - Name that escape when a `metalbrain planning issue` command fails on a GitHub request

- [`5d03f00`](https://github.com/AUAUST/lib-js-engrenage/commit/5d03f0008ebc41d87097181b92dbef6ab8affa08) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain planning issue read`, printing an issue's gist, named sections or comments from a local cache it refreshes with conditional requests

- [`9a5b6bb`](https://github.com/AUAUST/lib-js-engrenage/commit/9a5b6bb85b36bc996c0f2a0dee12479bc8eb881b) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain planning issue search`, printing one line per issue a GitHub issue search matches, or per issue in a state, with its type, labels, parent and header gist

- [`184a1b8`](https://github.com/AUAUST/lib-js-engrenage/commit/184a1b845ed110b9a9ce26680f7204e6fb748cd5) Thanks [@apademide](https://github.com/apademide)! - - Name the `metalbrain planning issue` commands in the git and issue-drafts rules for every issue read, search, comment and close, in place of the `gh issue` forms the guard refuses
  - State that `publish` keeps a plan's re-split and external-write logs in comments on the plan

- [`72f73b4`](https://github.com/AUAUST/lib-js-engrenage/commit/72f73b4e79d94defc9d37af46285f57ce2beb3b8) Thanks [@apademide](https://github.com/apademide)! - - Read an issue with its whole sub-issue tree through `metalbrain planning issue read --tree`

- [`3d57cad`](https://github.com/AUAUST/lib-js-engrenage/commit/3d57cad5d42a6415b1d327d34fb0f1106a992557) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain planning issue comment`, posting a comment on an issue or replacing one by its id
  - Add `metalbrain planning issue close`, closing an issue as completed, not planned or duplicate of a canonical issue, with an optional comment
  - Refresh the cached copy of each issue `claim`, `release`, `publish`, `comment` and `close` write, and of each cached issue listing one

- [`0c538e0`](https://github.com/AUAUST/lib-js-engrenage/commit/0c538e0556113623662c8a83ffa3aa828200afb1) Thanks [@apademide](https://github.com/apademide)! - - Refuse agent Bash commands running `pkill` or `killall`, or `kill` on anything but single PIDs and jobs

## 0.18.0

### Minor Changes

- [`3014b0b`](https://github.com/AUAUST/lib-js-engrenage/commit/3014b0bec0de5a89959e1ea734e6c7e2577317d0) Thanks [@apademide](https://github.com/apademide)! - - Declare a skill's subagent through the `agent` field of its `agents.instructions` entry

- [`8bb783a`](https://github.com/AUAUST/lib-js-engrenage/commit/8bb783acbb075c210ddd15668eca09856a217339) Thanks [@apademide](https://github.com/apademide)! - - Take the category and title of `metalbrain backlog add` as `--category` and `--title`, dropping the positional form
  - Take the category and purpose of `metalbrain backlog create` as `--category` and `--purpose`, dropping the positional form
  - Take the target category of `metalbrain backlog move` as `--category`, dropping the positional form
  - Take the category filter of `metalbrain backlog list` as `--category`, dropping the positional form

- [`928a773`](https://github.com/AUAUST/lib-js-engrenage/commit/928a77333e4fd4341ba071abe6e6a7a11f6c41f2) Thanks [@apademide](https://github.com/apademide)! - - Store backlog categories as `.ai/backlog/<category>.yml` with a `YYMMDD-xxxx` ID per entry, sync converting legacy `.md` categories and rewriting their references in the agent records and instruction files
  - Render the backlog index's category list from each category's `purpose`
  - Rename the `backlog-sites` sync check `backlog`, now rejecting entries that break the backlog file schema, sites naming no file and entries over their word budget
  - Drop the gate's warning on long backlog entries
  - Attribute runs from `Backlog:` brief lines carrying entry IDs

- [`0b98bf2`](https://github.com/AUAUST/lib-js-engrenage/commit/0b98bf23b25ab82e45a15c245e792248317fefed) Thanks [@apademide](https://github.com/apademide)! - - Move `engrenage batiment map` to its own `batiment map` command, dropping `engrenage batiment`

- [`de74536`](https://github.com/AUAUST/lib-js-engrenage/commit/de74536a158fff594ff8836d829a98257b6bf223) Thanks [@apademide](https://github.com/apademide)! - - Run `batiment` on nexus's own engine, resolving and validating each run before its action loads
  - Print `batiment --help` as the contract of every command, and its usage errors through the run's printer, without Commander's `error: ` prefix
  - Turn debug on for `metalbrain` with `METALBRAIN_DEBUG=1` and for `batiment` with `BATIMENT_DEBUG=1`, instead of `ENGRENAGE_DEBUG=1`
  - Derive a program's debug variable from its root command's name in upper case followed by `_DEBUG`, and drop `debugVariable` from `RunSettings`

- [`6932a6f`](https://github.com/AUAUST/lib-js-engrenage/commit/6932a6f16f0201f20957901946bd989d969e0c36) Thanks [@apademide](https://github.com/apademide)! - - Remove Codex support: the `./agents/codex` export, its hooks, skills, profiles and init steps
  - Delete on sync the Codex files earlier releases generated, keeping the project's own `.codex/hooks.json` entries
  - Reject `codex` in `agents.preferred` and the `codexHooks` option, naming the removal

- [`4a34131`](https://github.com/AUAUST/lib-js-engrenage/commit/4a34131c4e35fd3296dc38719f54e22dbc378d0c) Thanks [@apademide](https://github.com/apademide)! - - Add `command`, `forwardingCommand`, `option` and `argument` to `future/nexus/cli`, declaring commands as composed values
  - Accept a root command declaration in `createProgram`
  - Remove `defineForwardingCommand` in favour of `forwardingCommand`

- [`af0345a`](https://github.com/AUAUST/lib-js-engrenage/commit/af0345a1b4f2ec57cd321bc7f43b3649e5b1890b) Thanks [@apademide](https://github.com/apademide)! - - Let a command group under the `commands` layout hold any module besides `index.ts`, `executable.ts` and its role directories, each holding a command, several or a group
  - Remove the `commands` role preset from `@auaust/engrenage/roles`

- [`6b486ed`](https://github.com/AUAUST/lib-js-engrenage/commit/6b486ed8b3ab8133734e43e378ed8337386b665b) Thanks [@apademide](https://github.com/apademide)! - - Accept loaders in a group's `subcommands`: functions loading commands only when no earlier subcommand or loader provides the name looked up
  - Add `commandSource` to `future/nexus/cli`, for a loader to load commands yielding to earlier ones with `shadowable`
  - Fail `--help`, bare `help`, a bare group and an unknown command as a configuration error when two loaders or subcommands provide one name and the later is not shadowable, or one loader provides a name twice
  - Replace `CommandTokens["route"]` with `candidate`, the name tokens may route to
  - Time source loading as its own run phase

- [`98ec80b`](https://github.com/AUAUST/lib-js-engrenage/commit/98ec80b4e631f20b1748338a29a8cfd015acd334) Thanks [@apademide](https://github.com/apademide)! - - Add the `consultant` skill and agent, which the walker dispatches instead of a planner in consultant mode; projects walking issues add it with `metalbrain agents skills add consultant`
  - Replace an agent definition's `freshness` with `ceiling`, an absolute context size past which a resume is refused: 100k for the consultant and the merger, none for the planner

- [`edcd0dc`](https://github.com/AUAUST/lib-js-engrenage/commit/edcd0dcbe8b886503f3adf15fdb8ea61753c1d9e) Thanks [@apademide](https://github.com/apademide)! - - Order the directories of a namespace spanning several directories by its config root `layers`, so a lower directory importing a higher one fails the boundary checks and peer directories follow the root `relation`
  - Fail with `unknown-directory-layer` on a root `layers` entry, other than `*`, naming none of the namespace's directories
  - Stop a later directory's root `entry.ts` from reaching a higher directory

- [`d38936c`](https://github.com/AUAUST/lib-js-engrenage/commit/d38936c6209bb04288c37f8966ad7931543bf1cb) Thanks [@apademide](https://github.com/apademide)! - - Fail with `shared-structure-path` on a domain or sub-namespace path held in two directories of one namespace, naming both
  - Fail with `nested-namespace-directory` on a namespace directory listed inside another of its directories with no other environment's placement between
  - Stop the structure walk of a directory at another environment's placement, so a namespace directory re-entered below it is its own directory node

- [`d34e196`](https://github.com/AUAUST/lib-js-engrenage/commit/d34e19608e3f42aa9949868303d5c8f58be9e1a1) Thanks [@apademide](https://github.com/apademide)! - - Enable a namespace's scoped roles with `roles.enable` in its `.namespace.json`
  - Give each directory of a namespace spanning several directories its own purpose, enabled roles and language default roles, and its own project map row
  - Fail when the config enables roles at the root of a namespace spanning several directories: enable them in each directory's `.namespace.json` instead

- [`1336c56`](https://github.com/AUAUST/lib-js-engrenage/commit/1336c5634fdb7d19ffafe0888beca18be2d83286) Thanks [@apademide](https://github.com/apademide)! - - Add `directorySource` to `future/nexus/cli`, loading a command per subdirectory of the given directories: one holding the entry file mounts the program it default-exports in the current run, one holding only the executable file runs it as its own process with the rest of argv
  - Add `commandMount` to `future/nexus/cli`, a subcommand whose name and aliases are known up front and whose declaration loads only on a match, named by its origin in configuration errors
  - Add `launch` to `future/nexus/cli`, the only call of a program's executable module
  - Add `kind: "program"` to `ProgramDeclaration`

- [`9742be2`](https://github.com/AUAUST/lib-js-engrenage/commit/9742be245afd1acbf7b4dc7406c24f0cd5f9bb60) Thanks [@apademide](https://github.com/apademide)! - - Give each directory of a namespace spanning several directories its own `directory` structure node, holding its root files and described by its own `.namespace.json`
  - Apply config `structure` keys below the namespace root in every directory of the namespace
  - Fail on `children` set on the config `structure` root of a namespace spanning several directories
  - Remove the `metafile-kind-conflict` diagnostic code, since metafiles of different directories no longer merge

- [`569cc62`](https://github.com/AUAUST/lib-js-engrenage/commit/569cc62263551a0752146103e21cdfa68027cbf1) Thanks [@apademide](https://github.com/apademide)! - - Mirror each directory of a namespace spanning several directories under its own `tests/<directory>` root key instead of the namespace's name, a nested directory such as `src/web/legacy` at `tests/src/web/legacy`
  - Fail with `shared-tests-root-key` on a directory named like another namespace

- [`0dcc203`](https://github.com/AUAUST/lib-js-engrenage/commit/0dcc203f36d90af3ff707362c398b16c0de4f45c) Thanks [@apademide](https://github.com/apademide)! - - Refuse a Claude agent dispatch or `metalbrain agents dispatch` run whose brief names no thoroughness level

- [`43fb4c2`](https://github.com/AUAUST/lib-js-engrenage/commit/43fb4c2c73b5e171190a6a9c727e88dfe13fac7a) Thanks [@apademide](https://github.com/apademide)! - - Split `structure.effects.fallback` into `{ project, packages }`: `project` ranks unresolved imports and globals the project declares or nothing declares, `packages` ranks external modules nothing ranks; a single level no longer validates

- [`52fc1f8`](https://github.com/AUAUST/lib-js-engrenage/commit/52fc1f882236c9d1d35e49e8aefc83846c858e15) Thanks [@apademide](https://github.com/apademide)! - - Rank a module entry's own level under `level` instead of `default` in `structure.effects.modules`, so `symbols.default` alone ranks the default export
  - Give each custom level in `structure.effects.levels` as `{ name, purpose }`, and describe it by that purpose in project maps
  - List the configured effect levels in project maps instead of the default ones
  - Rank an exact module specifier before any glob, whatever their order
  - Rank an export by the first entry listing it in `symbols`, configured or shipped, before its module's level

- [`15a1c49`](https://github.com/AUAUST/lib-js-engrenage/commit/15a1c49210fef4699a70a6a43cc810d45e6f5941) Thanks [@apademide](https://github.com/apademide)! - - Report an effect doc tag above its role's invocation ceiling on variables, default exports, enums and namespaces, as `auaust/import-effects` already charges their invokers

- [`f477903`](https://github.com/AUAUST/lib-js-engrenage/commit/f4779031ab3b1badd084a49816b501d7107e07b9) Thanks [@apademide](https://github.com/apademide)! - - Remove the `engrenage-hook` binary; run `engrenage sync` to rewrite hook entries still naming it to `metalbrain hook`
  - Remove `hookProgram` and `hookProgramSource` from `@auaust/engrenage/constants`
  - Default a `HookDefinition` without `program` to `metalbrain`

- [`33ae283`](https://github.com/AUAUST/lib-js-engrenage/commit/33ae283dccce81997c5f916aedef81f18f2d375b) Thanks [@apademide](https://github.com/apademide)! - - Add execution (`globals`, `apis`, `syntax`, `module`) and bundler pass (`bundled`) to environment presets, tuned per registration under `environments.<name>`
  - Read tsconfig `lib`, `types` and `module`, build targets, `engines.node` and `init`'s generated config from the tuning of the registrations they concern
  - Fail the build config when the registrations on package entries resolve different runtimes
  - Remove the `src.host`, `src.baseline`, `src.node`, `src.apis`, `src.bundled` and `bin.node` options

- [`5bd76d6`](https://github.com/AUAUST/lib-js-engrenage/commit/5bd76d67294f7377185ad49af6393e33d053118d) Thanks [@apademide](https://github.com/apademide)! - - Derive environment import rights from each kind's `imports` relations and `inward` policy, replacing `consumesSource`
  - Check data imports through `import-environments`, removing `import-data`
  - Let `src` import `data` in published packages too

- [`4efd1af`](https://github.com/AUAUST/lib-js-engrenage/commit/4efd1af5393c532288c6f679ae44f44b8280a16e) Thanks [@apademide](https://github.com/apademide)! - - Contribute environment kinds to the `environmentKinds` slot; an `environments` entry names its `kind`
  - Resolve the `environments` config key to `{ entry, kind }` pairs

- [`6ab2fc0`](https://github.com/AUAUST/lib-js-engrenage/commit/6ab2fc0872bfcaef5a21c15fd917e62de233dc7e) Thanks [@apademide](https://github.com/apademide)! - - Select each environment's languages with `languages`, in its options or `.environment.json`, replacing `typescript.files`
  - Register TSX as the `tsx` language, selected by default in `src` and `tests` only

- [`647da04`](https://github.com/AUAUST/lib-js-engrenage/commit/647da04225ce8b626f9a045c804b92ff2f53e37b) Thanks [@apademide](https://github.com/apademide)! - - Place a registered environment on any directory below a scope's root with an `.environment.json` holding `environment: <name>`, reporting an unregistered name and a directory the config also places
  - Drop `languages` from `.environment.json`: tune the registered environment instead

- [`af2da6a`](https://github.com/AUAUST/lib-js-engrenage/commit/af2da6ad8154d11d3adc0d22a7925d726a3d08ba) Thanks [@apademide](https://github.com/apademide)! - - Declare an environment's root namespace in its `.environment.json`, with a `kind`, in place of its `.namespace.json`
  - Report an `.environment.json` outside a scope's direct child directory, beside a `.namespace.json` or naming an unknown kind
  - Register a workspace's environments from the `.environment.json` in its direct child directories
  - Replace `resolveEnvironmentDirs` and `hasUnignoredFile` with `discoverDeclaredEnvironment` for contributed environments

- [`72bddc8`](https://github.com/AUAUST/lib-js-engrenage/commit/72bddc8eaeb4e179c196209efdb12f819709221e) Thanks [@apademide](https://github.com/apademide)! - - Add the `evaluated` role preset for `*.config.ts` modules whose evaluation is their behavior, at the `effectful` level, in `src` and `tooling`
  - Classify the tooling environment's root files, so root `*.config.ts` files take the `evaluated` role and lint checks them
  - Add the `exports` field to `.domain.json` and config domains, mapping subpaths under a public domain's specifier to its files, and report `private-domain-exports` on a non-public domain declaring it

- [`c3ca37b`](https://github.com/AUAUST/lib-js-engrenage/commit/c3ca37b52ffa612775420d9d208607dbd48f7816) Thanks [@apademide](https://github.com/apademide)! - - Refuse, in `planning issue check` and `publish`, each section of a draft for another repository beyond its symptoms, leads and needed outcome
  - Mark an issue published from another repository with an external write header part, dropped when its own repository republishes it
  - Refuse a new Plan drafted for another repository
  - Have agents read another repository's records, reports, handoffs and issues, external writes included, as symptoms of a consumer's goal, and write issues for another repository as symptoms and needed outcome

- [`11d030a`](https://github.com/AUAUST/lib-js-engrenage/commit/11d030a6dcc940fa2d5040363d97b95c1be0e650) Thanks [@apademide](https://github.com/apademide)! - - Add the `fetch` API group: `fetch`, `Request`, `Response`, `Headers`, `FormData` and their init types, without browser globals
  - Generate the API groups from TypeScript's worker lib, dropping the browser-only `performance.timing`, `performance.navigation`, `EventCounts` and the `MediaSource` overload of `URL.createObjectURL`

- [`ec81798`](https://github.com/AUAUST/lib-js-engrenage/commit/ec8179829dd46a89cdc6ea153f187af34af8609b) Thanks [@apademide](https://github.com/apademide)! - - Run the whole test suite in `engrenage gate --all`, failing the gate when a test fails
  - Add `engrenage gate --all --skip <step>` to leave out whole-project checks or configured commands by name
  - Drop the workflows' test job and the `ci:test` script requirement unless `github.testShards` is above 1; with shards, run the check job's `ci:check` with `--skip=vitest`
  - Write `ci:test` in `engrenage init` only when `github.testShards` is above 1, and leave it out of the `ci` script

- [`2c6d0c7`](https://github.com/AUAUST/lib-js-engrenage/commit/2c6d0c7dcb8947e72ce58b18426d6636af96330c) Thanks [@apademide](https://github.com/apademide)! - - Charge references to globals and their static member paths in `auaust/import-effects`, reached directly or through `globalThis` or a host alias, from ranks each environment's execution host ships
  - Rank `structure.effects.modules` symbols by member path, the longest listed path winning
  - Give configured `node:` keys their bare specifier twin, as shipped ones have
  - Rank `node:perf_hooks` per member and `process.stdout` and `process.stderr` members apart
  - Rank `import.meta.env` and `process.env.NODE_ENV` `pure` in environments Vite bundles

- [`eba43a2`](https://github.com/AUAUST/lib-js-engrenage/commit/eba43a2977883f5e3b10335fddcddbf4063cb2e3) Thanks [@apademide](https://github.com/apademide)! - - Add `scenario` to `command()` in `future/nexus/cli`, printing a run of the command or one below it for that scenario unless `--output` names another
  - Pass the run's arguments and reporter to a program's failure handler
  - Replace `writeHookContext`, `denyToolUse` and `blockStop` in `future/metalbrain/runtimes` with `toHookOutput`, returning the hook output for the run's printer
  - Load `metalbrain`'s commands other than its hooks only when a run names no hook
  - Fail a metalbrain hook whose program fails to load with exit code 1 instead of failing open with a message

- [`46072c6`](https://github.com/AUAUST/lib-js-engrenage/commit/46072c6daa91cd1bb85674af5f674284fe593350) Thanks [@apademide](https://github.com/apademide)! - - Refuse **Tests** on a parent whose own work is only **Housekeeping**, in the issue contract and the issue-drafts rule

- [`cbe514d`](https://github.com/AUAUST/lib-js-engrenage/commit/cbe514d5e019b87880e0bd9199bd72fd63ed9547) Thanks [@apademide](https://github.com/apademide)! - - Rank modules by what evaluating them does apart from what their exports do once invoked, in `auaust/import-effects`
  - Charge invoking an imported binding to the position it runs in, including through local functions called at evaluation, and charge nothing for reading one or passing it along
  - Charge each import, re-export and `import()` its module's evaluation, a barrel's own role ceiling included
  - Accept an `evaluation` level and optional `symbols` in `structure.effects.modules` entries
  - Set the `index` and `entry` role presets' evaluation ceiling to `confined`
  - Set the `actions`, `adapters`, `operations`, `testutils` and `extension` role presets to a `confined` evaluation ceiling and an `effectful` invocation ceiling

- [`9d3135d`](https://github.com/AUAUST/lib-js-engrenage/commit/9d3135dd29b169c5b14f8fa5b908c4aea9d46032) Thanks [@apademide](https://github.com/apademide)! - - Add the `agents.instructions` slot, through which extensions register their sections and rules with their category, default selection, paths, former names and conditions
  - Require extension section and rule files to hold only `title` and `description` as frontmatter

- [`2e16360`](https://github.com/AUAUST/lib-js-engrenage/commit/2e163605d9e5cd42c637761982dfa6377523d0b6) Thanks [@apademide](https://github.com/apademide)! - - Accept **Facts** and **Decisions** sections on every issue type, and write both into `planning issue create` skeletons
  - Refuse drafts whose **Facts** or **Decisions** are not a flat bulleted list

- [`6784481`](https://github.com/AUAUST/lib-js-engrenage/commit/6784481c756234f5c3628b1b4d121d4c96977cec) Thanks [@apademide](https://github.com/apademide)! - - Remove the `tsx` language: `.tsx` files belong to an environment only when it selects `typescript({ tsx: "solid" })` or `typescript({ tsx: "preact" })`, which also sets the tsconfig `jsx` and `jsxImportSource`
  - Add the `typescript()` language selection and its `TypescriptOptions` type to `@auaust/engrenage/typescript`
  - Drop `.tsx` from the `src` and `tests` environments by default
  - Select Preact TSX in the `shopify-app` preset's extensions environment through its language instead of tsconfig keys
  - Default `tests.extension` to the extensions of the tests environment's languages instead of `.{ts,tsx}`

- [`e7557f4`](https://github.com/AUAUST/lib-js-engrenage/commit/e7557f4f49d9506c6e92f203f68a893f7fc8c2f4) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Run a linked checkout's build instead of its sources, and fail before running it when the build is older than the checkout's sources: run `pnpm build` in the checkout after changing it
  - Record the sources each tsdown build consumed in `.engrenage/build-sources.json`, ignored by Git and never published
  - Report a linked checkout as stale in `engrenage link` from that record instead of file times
  - Stop resolving the Prettier config and loading the Vite config natively under the `source` condition

- [`75dc54f`](https://github.com/AUAUST/lib-js-engrenage/commit/75dc54fe36881732b8524f7f1d04b0e4e6566b49) Thanks [@apademide](https://github.com/apademide)! - - Move `engrenage agents stats`, `dispatch`, `check`, `rules add` and `skills add` to `metalbrain agents`
  - Remove `engrenage agents`, including the legacy `engrenage agents claude hook` no-op

- [`605cbb3`](https://github.com/AUAUST/lib-js-engrenage/commit/605cbb37513f37092eb1a6cd016a7725f45d75f1) Thanks [@apademide](https://github.com/apademide)! - - Move `engrenage debt` to `metalbrain debt`

- [`d2cf5e8`](https://github.com/AUAUST/lib-js-engrenage/commit/d2cf5e87e99273a2ed57ae65486f9ea0932651d6) Thanks [@apademide](https://github.com/apademide)! - - Add `future/metalbrain/facts`, the manifest of word caps, output limit and fragment sources instructions render from
  - Move the word-cap types and constants from `future/metalbrain/records` to `future/metalbrain/facts`
  - Add the `@word-caps` instruction filler, rendering the configured word caps
  - Make `@agent-limits` a built-in instruction filler

- [`cd7ad83`](https://github.com/AUAUST/lib-js-engrenage/commit/cd7ad83d25ac74f088297ab7721c456b5f088784) Thanks [@apademide](https://github.com/apademide)! - - Run the PreToolUse guards as `metalbrain hook claude PreToolUse guardToolUse`, still blocking on Bash, Agent, Task and SendMessage
  - Run the output limit as `metalbrain hook claude PostToolUse limitOutput`
  - Remove `engrenage-hook claude PreToolUse`; run `engrenage sync` to update the hooks

- [`1a75ca1`](https://github.com/AUAUST/lib-js-engrenage/commit/1a75ca14ced9f259a31f9166a398f8eb3508ee42) Thanks [@apademide](https://github.com/apademide)! - - Run the lint on edit as `metalbrain hook claude PostToolUse lintEdit`, noticing a lint failure instead of dropping it
  - Run the gated agents' stop gate as `metalbrain hook claude Stop gateStop`, blocking with a `block` decision instead of exit code 2
  - Remove `engrenage-hook claude PostToolUse` and `engrenage-hook claude Stop`; run `engrenage sync` to update the hooks and agent files
  - Add `blockStop` to `@auaust/engrenage/future/metalbrain/runtimes`

- [`beda2c1`](https://github.com/AUAUST/lib-js-engrenage/commit/beda2c1a76c1d17dd445fbce0f93bf4ba2eb0890) Thanks [@apademide](https://github.com/apademide)! - - Move the SubagentStart, Stop and SubagentStop run records to `metalbrain hook claude <event>`, dropping them from `engrenage-hook claude`, whose `Stop` now requires its `skill` source
  - Record agent runs and the tool-call log under the main worktree's `.ai/stats` from any linked worktree

- [`3c3c991`](https://github.com/AUAUST/lib-js-engrenage/commit/3c3c9916dafcc004b7cff1c2de23fdcd718cb940) Thanks [@apademide](https://github.com/apademide)! - - Name `pnpm metalbrain` commands in the shared instructions, and record friction and discarded solutions through `metalbrain friction|discarded`, their recurrence from `stats`
  - Retire `.ai/backlog/index.md`: sync deletes it, the Backlog section holds its filing rules and init creates `.ai/backlog/index.yml` instead
  - Render the issue and backlog word caps in the issue-drafts and word-caps rules from the config
  - Remove `formatBacklogIndex` and `migrateBacklogIndex` from `future/metalbrain/instructions`, and rename `backlogIndex` to `legacyBacklogIndex` in `future/metalbrain/backlog/constants`

- [`ec2c85f`](https://github.com/AUAUST/lib-js-engrenage/commit/ec2c85faa63f154dbbeb7cfeaf0a360aca3dfda5) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain friction|discarded|pending add|list|search|show|close|stats`, storing each log as `.ai/<kind>.yml`
  - Migrate `.ai/friction.md` and `.ai/discarded.md` to YAML on sync once no instruction file names them
  - Add the `agents.wordCaps.logEntry` word cap
  - Declare each record field in `future/metalbrain/records` as `{ type, description }`, and accept one-file kinds through `location.file` and counting by `groupBy` through `countRecords`

- [`e84fae3`](https://github.com/AUAUST/lib-js-engrenage/commit/e84fae3dd02a9dfe7e70bc810dc4ff3d0b49ce11) Thanks [@apademide](https://github.com/apademide)! - - Run `metalbrain` on nexus's own engine, resolving and validating each run before its action loads
  - Name the full command path in every chained `metalbrain` invocation, as in `friction add … --next friction add …`
  - Print `metalbrain` usage errors through the run's printer, without Commander's `error: ` prefix
  - Fail a `metalbrain hook` run open whatever run options precede `hook`, without echoing its usage errors to stderr
  - Hand a program's failure handler the command path the run resolved to and the default report
  - Mark repeatable `metalbrain` options as such in their help

- [`a9c5e75`](https://github.com/AUAUST/lib-js-engrenage/commit/a9c5e75df962617caf2224f58833475d25da98e4) Thanks [@apademide](https://github.com/apademide)! - - Move `engrenage planning issue create`, `claim`, `check`, `publish`, `release` and `planning walk check` to `metalbrain planning`
  - Move `engrenage github fetch` and `github labels sync` and `prune` to `metalbrain github`
  - Remove `engrenage planning` and `engrenage github`

- [`d86f15d`](https://github.com/AUAUST/lib-js-engrenage/commit/d86f15d23c539a843a2a1542e2be1b20180bef14) Thanks [@apademide](https://github.com/apademide)! - - Remove `createProgram` from `future/nexus/cli`; declare programs with `program` instead
  - Remove `commandRegistration`, `commandExtension` and `commandForwarding` from `future/nexus/cli/constants`
  - Make `runProgram` take only a program declaration, dropping its `scenarios` and `detectors` settings in favour of the program's own
  - Stop bundling Commander into the package
  - Remove `collectArgument` from `nexus/cli`: declare the option `multiple` instead

- [`45e881e`](https://github.com/AUAUST/lib-js-engrenage/commit/45e881ee1ea0e2689f9d715fd77f45d8c2b57392) Thanks [@apademide](https://github.com/apademide)! - - Remove `defineCommand`, `defineLazyCommand`, `defineGroup` and `defineChainedCommand` from `future/nexus/cli`; declare commands with `command`, `argument` and `option` instead
  - Remove the `CommandDefinition`, `CommandParameters`, `DefaultActionParameters` and `ExtendCommand` types from `future/nexus/cli`
  - Make `createProgram` take only a command declaration

- [`6966cbb`](https://github.com/AUAUST/lib-js-engrenage/commit/6966cbb427e35be8f4d7cd47d30c8a5ddcf09ae7) Thanks [@apademide](https://github.com/apademide)! - - Make nexus's `launch` take a loader resolving to the program and its run settings, enabling Node's module compile cache before loading it unless `compileCache: false`
  - Export the `ProgramLaunch` type from `future/nexus/cli`

- [`ae1a6d2`](https://github.com/AUAUST/lib-js-engrenage/commit/ae1a6d2f2425678f47181fe4f31651f48b882ebe) Thanks [@apademide](https://github.com/apademide)! - - Remove `positionalOptions` from `command()`: an option now always binds to the command it follows

- [`38ed141`](https://github.com/AUAUST/lib-js-engrenage/commit/38ed141d7ddd7563115702ccf38fdee801917c01) Thanks [@apademide](https://github.com/apademide)! - - Add the `--output <scenario>` run option and detect the scenario otherwise: `agent` for agents, CI and output without a TTY, else `human`
  - Add the rich and JSON printers, data entries, scenarios, detectors and per-command printer bindings to `future/nexus/cli`
  - Replace the `printer` option of `runProgram` with `scenarios` and `detectors`
  - Replace the `--json` flag of `metalbrain debt` with `--output json`

- [`6e2dbcc`](https://github.com/AUAUST/lib-js-engrenage/commit/6e2dbcc33c4bd4fbed6095a02134b74f3cce11a7) Thanks [@apademide](https://github.com/apademide)! - - Replace the plan's **Goal** section with **Compass** in drafts and issue checks
  - Rename the `agents.wordCaps.goal` option to `agents.wordCaps.compass`

- [`5636f05`](https://github.com/AUAUST/lib-js-engrenage/commit/5636f053fd758863d35f1fb9e9a036e3b10d44fd) Thanks [@apademide](https://github.com/apademide)! - - Add the `printing` effect level between `pure` and `confined`, which configs listing levels must name
  - Rank `node:console` at `printing`
  - Restate each default level's purpose as including the levels below it

- [`f25c2d6`](https://github.com/AUAUST/lib-js-engrenage/commit/f25c2d61bc883fb79fd7733b3f9a6f0f724f7808) Thanks [@apademide](https://github.com/apademide)! - - Chain invocations of any chainable commands in every program on nexus's engine, each running in its own run context, the first failure, thrown or by exit code, stopping the rest while earlier ones keep their effects
  - Add `chainable: false` to `command` in `future/nexus/cli`, making a command and every command below it unchainable, as metalbrain's hooks and forwarding commands are
  - Remove `runInvocations`, `InvocationsError` and `InvocationFailure` from `future/nexus/cli`

- [`8c3f24d`](https://github.com/AUAUST/lib-js-engrenage/commit/8c3f24d599dea7beb75da85ce7bcc9b285035c50) Thanks [@apademide](https://github.com/apademide)! - - Add `structure.effects.globals` to rank globals and their member paths ahead of the bundler's and the shipped tables
  - Charge `structure.effects.fallback.project` to a global nothing ranks that the project declares or nothing declares

- [`c3e1624`](https://github.com/AUAUST/lib-js-engrenage/commit/c3e162448149ff4db66e5dfd0f8f915b495b2f5d) Thanks [@apademide](https://github.com/apademide)! - - Rank `metalbrain <kind> search` results with a query in GitHub code search syntax, its arguments joined into one query
  - Add `metalbrain search`, ranking the entries of every searchable record kind together
  - Add `--limit`, `--offset` and `--text <raw>` to every record search
  - Declare each record kind's searchable fields and their weights under `search` in `RecordKind`
  - Change `searchRecords` to take several kinds and a query, returning ranked entries

- [`fb14a38`](https://github.com/AUAUST/lib-js-engrenage/commit/fb14a380201423d500f69d3a90818e3cc09dc7bb) Thanks [@apademide](https://github.com/apademide)! - - Add the `data.options`, `static.options` and `workspaces.options` config keys, resolving each section's options without discovering the project
  - Read every contributed environment's options from its `<name>.options` key, whatever its kind

- [`e14c668`](https://github.com/AUAUST/lib-js-engrenage/commit/e14c66889c1c160f2a82755690451503bb2906b1) Thanks [@apademide](https://github.com/apademide)! - - Give record entries IDs naming their kind, such as `BL-3fa9c1` and `FR-08d2e7`
  - Rename former `YYMMDD-xxxx` entry IDs on sync, mapping each to its new ID in `.ai/renamed-ids.yml`
  - Resolve former entry IDs passed to metalbrain commands, naming their new ID
  - Add `metalbrain show` and `metalbrain close`, taking entry IDs of any kind
  - Check every record kind in the `records` sync check, replacing the `backlog` check

- [`2916ce3`](https://github.com/AUAUST/lib-js-engrenage/commit/2916ce35cc87f05333b4df8d04e2a984597a2a28) Thanks [@apademide](https://github.com/apademide)! - - Write a `created` UTC time on every record entry, and backfill it on sync from former IDs
  - Add `tap <id…> [--note <text>]` to the backlog, friction, discarded and missing commands
  - Show tap counts in `list` and `search` lines, taps in `show`, and count taps in `stats`
  - Order search ties by newest `created`
  - Merge every record file by union through the synced `.gitattributes`
  - Reject entries without `created` and taps naming no entry in the record check

- [`960d4c4`](https://github.com/AUAUST/lib-js-engrenage/commit/960d4c47c1d357919f304405ef9e71e630199188) Thanks [@apademide](https://github.com/apademide)! - - Move the tsconfig options of environments from `<name>.tsconfig` to `environments.<name>.tsconfig`
  - Write one root tsconfig per registered environment whose preset has a tsconfig, built-in names or not
  - Fail when `environments.<name>.tsconfig` is set on an environment whose preset has no tsconfig

- [`1e86dd9`](https://github.com/AUAUST/lib-js-engrenage/commit/1e86dd9b071456d80d7b11d48aec42c1dca41555) Thanks [@apademide](https://github.com/apademide)! - - Rename the `environment` config key to `dependencies`

- [`e30b3ed`](https://github.com/AUAUST/lib-js-engrenage/commit/e30b3edbb0bfb11d61f510450a8a1a74a3b668b4) Thanks [@apademide](https://github.com/apademide)! - - Add report entries (line, title, list, table, tree, stack and completion) with semantic span styles, a `Printer` port and the dense printer, exported from `future/nexus/cli`
  - Accept entries in every `Reporter` method and add `complete` for the completion line, shown under `--quiet`
  - Replace the `reporter` option of `runProgram` with `printer`
  - Print the gate's passing line under `--quiet`

- [`cfccae0`](https://github.com/AUAUST/lib-js-engrenage/commit/cfccae09af6eca7d418274ab878f45a9975247e1) Thanks [@apademide](https://github.com/apademide)! - - Require `resplit` in `planning issue publish` only when a draft removes a published child from a published issue's `subIssues` or moves a published issue to another parent, refusing it on a draft that only adds or reorders children

- [`84adf12`](https://github.com/AUAUST/lib-js-engrenage/commit/84adf1270f721df83ffbb069711bfd124410456d) Thanks [@apademide](https://github.com/apademide)! - - Refuse publishing a change to a published issue's `subIssues` or parent under a plan without a `resplit:` reason in its draft manifest
  - Log each re-split as a dated line in the plan's generated **Re-split log** section, after **Decisions**

- [`85f704f`](https://github.com/AUAUST/lib-js-engrenage/commit/85f704f0f2d93d67e101571bb3e42155c83f75a0) Thanks [@apademide](https://github.com/apademide)! - - Check role contracts and effect ceilings in every enforced environment, `bin` included

- [`700684c`](https://github.com/AUAUST/lib-js-engrenage/commit/700684c51b432c1fd3b6689a0d8f6c78ee1f0011) Thanks [@apademide](https://github.com/apademide)! - - Apply default roles to every environment of a kind: a `roles` contribution's `environments` lists environment kinds, no longer environment names

- [`217bf8d`](https://github.com/AUAUST/lib-js-engrenage/commit/217bf8d4d24b4044ba8eee4e6dc39318ddf1d06d) Thanks [@apademide](https://github.com/apademide)! - - Accept a role's `effects` as `{ evaluation, invocation }` ceilings, a single level still setting both
  - Give the `index` and `entrypoint` presets a `pure` evaluation ceiling
  - Show each ceiling in structure labels and project maps where a role's ceilings differ
  - Resolve a role contract's `effects` and an entity's `effects` to `{ evaluation, invocation }` instead of one level

- [`206a9fa`](https://github.com/AUAUST/lib-js-engrenage/commit/206a9fac4db6edc9fd9a95a0e224254f19f59938) Thanks [@apademide](https://github.com/apademide)! - - Rename the role contract's `scoped` flag to `optIn`

- [`ab77dd0`](https://github.com/AUAUST/lib-js-engrenage/commit/ab77dd0b67dadacb8a67ab8c7bda10cb3f13d5f4) Thanks [@apademide](https://github.com/apademide)! - - Set the `commands`, `components`, `contexts` and `hooks` role presets to a `confined` evaluation ceiling and an `effectful` invocation ceiling
  - Set the `executable` and `testsetup` role presets to `effectful`
  - Set the `schemas` role preset to `confined`
  - Set the `extension` role preset's evaluation ceiling to `pure`

- [`2e4fed6`](https://github.com/AUAUST/lib-js-engrenage/commit/2e4fed6cd996efd153f416748b41b13545721085) Thanks [@apademide](https://github.com/apademide)! - - Keep an app's non-public roles private to their domain: `surface` no longer makes a role public
  - Reject a `surface` on a role that is not public

- [`ac3e328`](https://github.com/AUAUST/lib-js-engrenage/commit/ac3e328a052a1228077e3bc9be3064d3f8c85262) Thanks [@apademide](https://github.com/apademide)! - - Remove the role names and role contract constants from the `@auaust/engrenage/roles/constants` subpath

- [`e2cbba7`](https://github.com/AUAUST/lib-js-engrenage/commit/e2cbba7c076dad77ceff9f312d4aa57b9bcc83cf) Thanks [@apademide](https://github.com/apademide)! - - Stop building workspace code in the root tsdown build, leaving it to each workspace's own build
  - Remove the workspace entries argument of createTsdownEntries

- [`f9fd5a8`](https://github.com/AUAUST/lib-js-engrenage/commit/f9fd5a846dadb833003f62816809a3fc9597e657) Thanks [@apademide](https://github.com/apademide)! - - Split every run of a program on nexus's engine on bare `--next` tokens, before `--`, each invocation naming its full command path
  - Resolve every invocation before any action loads, naming the invocation of each usage error
  - Reserve `--next`, refusing a command declaring it, so a forwarding command such as `engrenage vitest` receives a bare `--next` only after `--`
  - Apply run options from any invocation to the whole run, failing on conflicting verbosity flags or differing `--output` values
  - List `--next` and its syntax among the run options of a program's help

- [`526b4c9`](https://github.com/AUAUST/lib-js-engrenage/commit/526b4c92a5cc405fd0c7978f9ce5665f026973c4) Thanks [@apademide](https://github.com/apademide)! - - Lint each workspace's files with its own config: its traits, dependencies, TypeScript options, environments and structure select and configure its conventions, recommended rules, import presets and role rules
  - Lint workspaces declared only by `.workspace.json`
  - Remove the `files.workspaces` ESLint scope reference: a convention's `files.code` covers each scope's own code

- [`a1f1f18`](https://github.com/AUAUST/lib-js-engrenage/commit/a1f1f18dc02e27bf551f3282b8b47e8c28fffc8e) Thanks [@apademide](https://github.com/apademide)! - - Fail the load when a scope places an environment on a directory inside a nested workspace, naming the workspace's `.workspace.json` to register it in
  - Keep each scope's `dirs` and `files` globs from matching inside nested workspaces

- [`0b51dc7`](https://github.com/AUAUST/lib-js-engrenage/commit/0b51dc778f716f2159cd72fc6333826fc98ac3b4) Thanks [@apademide](https://github.com/apademide)! - - Add the `name` config key, which a `.workspace.json` sets to override its glob entry's package name
  - Sync each workspace's `private` and `publishConfig` from its own `published` trait, and its `devEngines.runtime` from its own `runtime`
  - Generate each workspace's barrels from its own structure
  - Stop writing the `#self/*` import into workspaces: import their modules through their synced `#…` aliases and delete the stale `#self/*` entry

- [`d83d252`](https://github.com/AUAUST/lib-js-engrenage/commit/d83d2525befa4cc547530997bf924a05978f5072) Thanks [@apademide](https://github.com/apademide)! - - Register environments in a workspace's `environments`, its glob entry's or `.workspace.json`, placed relative to the workspace, beside the root's registrations each workspace inherits and re-places relative to itself
  - Place a workspace's top-level namespaces at the directories its registrations declare
  - Resolve each workspace instance's execution, its tsconfig's included, through the workspace's config, at the workspace's `runtime.node` when its Node major is unset
  - Fail discovery when a workspace's `.workspace.json` or glob entry sets a project-only or invalid key
  - Leave a namespace's root `index` and `entry` files out of a scope's synced `exports`

- [`36d9257`](https://github.com/AUAUST/lib-js-engrenage/commit/36d9257428cc5897f01fbac84eb0163f96af3a2a) Thanks [@apademide](https://github.com/apademide)! - - Require **Done when** on segments

- [`7c5e55a`](https://github.com/AUAUST/lib-js-engrenage/commit/7c5e55a408c713e93906499e5942d73c66d3369d) Thanks [@apademide](https://github.com/apademide)! - - Declare the Shopify theme namespaces, with the `liquid-theme` namespace kind and environment preset and the `liquid` language, in each scope selecting the `shopify-theme` preset
  - Locate the Shopify theme Vite output only in scopes selecting the `shopify-theme` preset, no longer wherever `@shopify/prettier-plugin-liquid` is installed (breaking)
  - Add the `json` language
  - Keep files of non-module languages out of workspace code globs

- [`e30c52e`](https://github.com/AUAUST/lib-js-engrenage/commit/e30c52e5d09b6085c8bdcd869e4e188d55292bc7) Thanks [@apademide](https://github.com/apademide)! - - Charge the configured `structure.effects.fallback.project` to an import whose specifier resolves to no module in `auaust/import-effects`
  - Report a side-effect import above its importer's evaluation ceiling with the fixes it takes, and offer to drop one whose target evaluates `pure`
  - Add `imports` to build tool entries, ranking the imports a bundler erases in the environments it bundles
  - Rank CSS, `?url` and `?raw` imports `pure` in environments Vite bundles

- [`87d8c03`](https://github.com/AUAUST/lib-js-engrenage/commit/87d8c034959eca56e602bdc65cc13ff395c70059) Thanks [@apademide](https://github.com/apademide)! - - Register extension skills through the `agents.instructions` slot, with their category, default selection, invocation, former names and conditions
  - Require extension skill files to hold only `title` and `description` as frontmatter

- [`9c0112a`](https://github.com/AUAUST/lib-js-engrenage/commit/9c0112a080cb241e5329c0dd03ca1409e70fad6f) Thanks [@apademide](https://github.com/apademide)! - - Refuse **Steps** sections and `Checkpoint:` lines in issue bodies, naming their conversion to **Done when** and **Context**
  - Require **Done when** on task leaves, parents, plans and problems going to a worker, and on problem drafts
  - Add **Provides** to tasks and **Fix** to problems: a problem with **Fix** goes to a worker, one with **Leads** or neither to a debugger
  - Send a problem still holding **Steps** to a debugger
  - Forbid **Provides** and **Tests** on segments, and **Leads** and **Fix** on parents
  - Send a parent without **Housekeeping** to a worker once its sub-issues are closed, and mark ready plans and segments as `verification` in `planning walk check`
  - Check debugger drafts against the required sections too

- [`511466f`](https://github.com/AUAUST/lib-js-engrenage/commit/511466fa1db345701efe5b1333e5c2b822cf4936) Thanks [@apademide](https://github.com/apademide)! - - Charge writes in `auaust/import-effects` by who owns the state they change: nothing for the running function's own, `confined` for received, enclosing-function and unexported module state, `effectful` for exported module state, imported bindings and globals
  - Charge `observing` for reading a `let` or `var` another function declares in `auaust/import-effects`
  - Charge reading a ranked member path of an external binding, such as `env.HOME` from `node:process`, its member rank in `auaust/import-effects`

- [`c04499b`](https://github.com/AUAUST/lib-js-engrenage/commit/c04499bb9fe92c2fa8b9afd456ec475724821830) Thanks [@apademide](https://github.com/apademide)! - - Read a brief's `Thoroughness:` line instead of `Budget:` for the subagent's thoroughness level
  - Rename the `metalbrain hook claude budget` command `metalbrain hook claude thoroughness`
  - Rename the agent frontmatter key `budget` `thoroughness`
  - Record a `Thoroughness stop:` report as the `thoroughness` outcome instead of `Budget stop:` as `budget`
  - Rename a run record's `budget` entry `thoroughness`, its `budget` field `limit`, reading older records as before
  - Rename the `metalbrain/budgets.json` subpath `metalbrain/thoroughness.json` and the subagent state files `.budget.json` to `.thoroughness.json`
  - Rename the `metalbrain/runtimes` exports `budgetExtension`, `budgetLevels`, `checkBudget`, `isBudgetLevel`, `parseBudgetState`, `readBudgets` and `AgentRunBudget` to `thoroughnessExtension`, `thoroughnessLevels`, `checkThoroughness`, `isThoroughnessLevel`, `parseThoroughnessState`, `readThoroughnessLimits` and `AgentRunThoroughness`
  - Show agent stats' level and token limit under the `Thoroughness` and `Token limit` columns
  - Word the hook's warnings as thoroughness warnings past a token limit

- [`6ead281`](https://github.com/AUAUST/lib-js-engrenage/commit/6ead28186ffaec4c3f752ffbbfcdcf4f96b350e3) Thanks [@apademide](https://github.com/apademide)! - - Rename the dispatch level to thoroughness: `Thoroughness:` brief lines, `Thoroughness stop:` reports, Analysis › Thoroughness levels
  - Rename word budgets to word caps in the instructions
  - Take the smallest step toward the ideal in request analysis, recording what it leaves instead of dropping it
  - Reserve instruction changes to the writer in every skill, exempting config or code changes that alter synced instructions
  - Keep the grammar carrying conditions, exceptions, sequence and scope, and rewrite the over-compressed rules
  - Default mergers to the `scoped` level
  - Clarify implement's level stop, curation's parallel analysers, debugging's no-commit rule and architecture review's analysis method

- [`e395324`](https://github.com/AUAUST/lib-js-engrenage/commit/e3953242984dc78b3c4577c8b62c587839269478) Thanks [@apademide](https://github.com/apademide)! - - Rename the `toolsAgents` built-in extension to `toolsMetalbrain`, now named `tools/metalbrain`, and add `toolsMetalbrainClaude`; `toolsAgentsClaude` only registers the Claude runtime
  - Remove the `@auaust/engrenage/agents`, `agents/constants`, `agents/claude` and `agents/claude/constants` entries
  - Add `@auaust/engrenage/metalbrain`, `metalbrain/constants`, `metalbrain/claude` and `metalbrain/claude/constants` for engrenage's metalbrain glue
  - Add `@auaust/engrenage/future/metalbrain/{backlog,instructions,records,runtimes}` and their `/constants` subpaths for the code bound for `@auaust/metalbrain`

- [`de29940`](https://github.com/AUAUST/lib-js-engrenage/commit/de2994070ec5a1dad51a243855a4c444e7f1d082) Thanks [@apademide](https://github.com/apademide)! - - Fail `engrenage typecheck` and the gate's typecheck step when no environment is type-checked
  - Name the environments `engrenage typecheck` and the gate skip, with `check: false` or a disabled tsconfig
  - Name the environments holding TypeScript files without a tsconfig, which `engrenage typecheck` and the gate skip
  - Check the project `engrenage typecheck -p` names instead of building the base tsconfig

- [`6e3c3da`](https://github.com/AUAUST/lib-js-engrenage/commit/6e3c3daf345f76af55072f971ad2a2b20a3e6ccd) Thanks [@apademide](https://github.com/apademide)! - - Drop `.mts` and `.cts` from every environment's TypeScript files by default: globs, tsconfig includes, test patterns, aliases, workspace exports and barrels take `.ts` alone
  - Add the `moduleExtensions` TypeScript option, as in `typescript({ moduleExtensions: [".mts", ".cts"] })`, to opt an environment into those module formats

- [`4a99bc7`](https://github.com/AUAUST/lib-js-engrenage/commit/4a99bc7bc1903fb1b4f13f57fd8d1031f40ba213) Thanks [@apademide](https://github.com/apademide)! - - Export only the designed entries of an unpublished scope's `src` to the workspaces importing it, `.tsx` entries included

- [`3cc649e`](https://github.com/AUAUST/lib-js-engrenage/commit/3cc649e1278241eb8131ced32e2ee0e9547258fe) Thanks [@apademide](https://github.com/apademide)! - - Add `--silent` and `--quiet` to every command, and make `--debug` and the program's debug variable print every debug report besides stack traces
  - Reject two verbosity flags given together as a usage error
  - Require a `debug` method on reporters passed to `runProgram`

- [`6b1679f`](https://github.com/AUAUST/lib-js-engrenage/commit/6b1679f1ebb71a4c55c930014d51cf51f5418ec1) Thanks [@apademide](https://github.com/apademide)! - - Collect only the tests environment's test files in Vitest, with or without the `published` trait
  - Collect each workspace's tests by its own `tests` options, and none of a workspace without an active tests environment

- [`5fd1d6e`](https://github.com/AUAUST/lib-js-engrenage/commit/5fd1d6e6289c794160cb479106a29f80873ea746) Thanks [@apademide](https://github.com/apademide)! - - Rename the `agents.budgets` config section `agents.wordCaps`
  - Rename the `word-budgets` sync check `word-caps`
  - Move `.engrenage/word-budgets.json` to `.engrenage/word-caps.json` on sync
  - Rename the `metalbrain/records` exports `BudgetFinding`, `BudgetKind`, `BudgetMode`, `Budgets` and `formatBudgetFinding` to `WordCapFinding`, `WordCapKind`, `WordCapMode`, `WordCaps` and `formatWordCapFinding`
  - Rename a record kind's `budget` key `wordCap`
  - Report texts over their word cap instead of their budget
  - Rename the `budgets` agent rule `word-caps`, moving `.claude/rules/budgets.md` on sync

- [`4f3b920`](https://github.com/AUAUST/lib-js-engrenage/commit/4f3b920ed05390023bb459b17bc05fe985581698) Thanks [@apademide](https://github.com/apademide)! - - Resolve each workspace through its own config, reached with `context.scope(dir)`: project keys resolve through the root, inherited keys over the root's values, the rest from the workspace's glob entry, preset and `.workspace.json`
  - Let extensions declare each config key's `scope`: `project`, `scoped` or `inherited`
  - Accept config keys in a `workspaces` glob entry, refusing project-only ones there and in `.workspace.json`

- [`80ea129`](https://github.com/AUAUST/lib-js-engrenage/commit/80ea129ce81e2feec798be1ccca3398897cd5fef) Thanks [@apademide](https://github.com/apademide)! - - Resolve `define` per workspace: a workspace's builds get only the values it sets, none of the root's
  - Declare a workspace's defined globals in its own `src` declarations file

- [`d09f73e`](https://github.com/AUAUST/lib-js-engrenage/commit/d09f73e657ecf83783d46fe50b02fd73870ce7db) Thanks [@apademide](https://github.com/apademide)! - - Stop workspace environments from inheriting the root environment of the same key: share root settings through an environment preset the root declares and the workspace environment selects
  - Accept an empty `execution.apis` list whatever the environment's globals

- [`7e7d920`](https://github.com/AUAUST/lib-js-engrenage/commit/7e7d9205cbf6c31bb429d34c8600c08cf9bb1e76) Thanks [@apademide](https://github.com/apademide)! - - Write one tsconfig per TypeScript environment placed in a workspace, at its tsconfig `path` resolved against the workspace, referenced by the base tsconfig
  - Remove `workspaces.<glob>.tsconfig`; set its options on `environments.<name>.tsconfig` instead
  - Stop writing each workspace's `tsconfig.json`, which sync leaves on disk: delete it by hand, moving its options to `environments.<name>.tsconfig`, except in a `shopify-app` extension, where the `shopify-extensions` environment writes it
  - Fail when two tsconfigs resolve to one file

- [`77f87c5`](https://github.com/AUAUST/lib-js-engrenage/commit/77f87c5682e06b755cd6e61034f701805b27d15d) Thanks [@apademide](https://github.com/apademide)! - - Discover workspaces by their `.workspace.json`, reporting a `workspaces` glob match without one

- [`670bdee`](https://github.com/AUAUST/lib-js-engrenage/commit/670bdee0a629dadd3fd9605faae1cab7c54fb1c2) Thanks [@apademide](https://github.com/apademide)! - - Replace `Entity.workspace` with `Entity.scope` and make `Entity.environment` optional, unset for a file outside every environment of its scope
  - Name the scope in the lint message refusing an import of an undeclared workspace dependency
  - List scope dependencies under `## Scopes` in the generated project map

- [`d4690b4`](https://github.com/AUAUST/lib-js-engrenage/commit/d4690b4ee3d145b3d5cbc5d84e1f9f062ec60243) Thanks [@apademide](https://github.com/apademide)! - - Exclude a workspace's own test fixtures from its tests tsconfig, and treat every workspace's fixtures as fixtures in ESLint, jscpd and Vitest
  - Include a workspace's own source declarations file in its tsconfigs instead of the root's; set `execution.globals` on a workspace environment that relied on the root's ambient types

- [`b2f0141`](https://github.com/AUAUST/lib-js-engrenage/commit/b2f01417b714983953a1727d635f1e6a6af35e05) Thanks [@apademide](https://github.com/apademide)! - - Run each workspace's tests in its own Vitest project, with its own `define` values, test patterns and setup files, in the root's single run
  - Keep the root's test patterns and setup files out of workspace tests

- [`2ea9fe3`](https://github.com/AUAUST/lib-js-engrenage/commit/2ea9fe37c8a5ac15154003f89aeb7fe5b23a3c89) Thanks [@apademide](https://github.com/apademide)! - - Move the `workspaces` glob entries under `workspaces.globs`, preset keys included (breaking)
  - Add `workspaces.extra`: `"report"` reports each `.workspace.json` no glob matches as an `unmatched-workspace` error and ignores it, `"accept"` (default) keeps it a workspace

### Patch Changes

- [`ae9f9eb`](https://github.com/AUAUST/lib-js-engrenage/commit/ae9f9eb6608de597541acee84c63368f429ba62e) Thanks [@apademide](https://github.com/apademide)! - - Show thinking share, batched calls and 5-minute cache misses per agent in `metalbrain agents stats`
  - Show tool results by family and the largest tool results in `metalbrain agents stats`
  - Count calls per model in `metalbrain agents stats`

- [`c59ec60`](https://github.com/AUAUST/lib-js-engrenage/commit/c59ec607652d8a1cda258ac698358961d9da0f33) Thanks [@apademide](https://github.com/apademide)! - - Refuse agent commit subjects without a commit type from the git rule, and agent commit bodies other than `Closes`/`Towards` lines
  - Refuse agent commit attribution lines when `agents.attribution` is `false`
  - Refuse agent commits raising counts in `eslint-suppressions.json`
  - Deny `git push` in Claude settings

- [`828e44e`](https://github.com/AUAUST/lib-js-engrenage/commit/828e44e5c5572aa92b584687205dc7126d0caaba) Thanks [@apademide](https://github.com/apademide)! - - Have dispatched agents write their reports to a file under `.ai/reports/` their dispatcher names, ending with a short reading guide instead of the full report
  - Have dispatchers forward reports by path, read only the parts they act on and delete each once its findings are applied or recorded

- [`16c66c5`](https://github.com/AUAUST/lib-js-engrenage/commit/16c66c52180171e4da2afd09acbe03266b177b88) Thanks [@apademide](https://github.com/apademide)! - - Show each agent run's budget level, budget and warning count in agent stats

- [`9165227`](https://github.com/AUAUST/lib-js-engrenage/commit/916522706eb1d975df5207b87dea68bf5795eb56) Thanks [@apademide](https://github.com/apademide)! - - Show dollar cost per role, agent and model in `metalbrain agents stats`
  - Record agent run tokens per model and price tier
  - Match model facts through aliases and dated model ids

- [`0fd960a`](https://github.com/AUAUST/lib-js-engrenage/commit/0fd960a27bbe6b3e581009bfb8c78bcea9447e60) Thanks [@apademide](https://github.com/apademide)! - - Record each subagent run's `Draft:` and `Backlog:` brief lines and its hand-back outcome
  - Add `--outcome` to `metalbrain agents stats`, aggregating runs by outcome and by role with outcome
  - Raise the default word budgets of issue goals, context and done-when sections to 150 and of backlog entries to 100

- [`9ccfdf4`](https://github.com/AUAUST/lib-js-engrenage/commit/9ccfdf4ab50319f6a2466030f92a1e0bc8f8c6cc) Thanks [@apademide](https://github.com/apademide)! - - Add `--all` and `--since <date>` to `metalbrain agents stats`, aggregating runs across sessions by role, model and day

- [`cb27278`](https://github.com/AUAUST/lib-js-engrenage/commit/cb27278f591d6aba9549430aef752b7f14abc906) Thanks [@apademide](https://github.com/apademide)! - - Give a bundled `src`'s generated `#` aliases an `engrenage` condition targeting their `.ts` module, so `engrenage`, its scripts and `node -C engrenage` load programs and config importing them: run `pnpm engrenage sync`

- [`9828b08`](https://github.com/AUAUST/lib-js-engrenage/commit/9828b08223b641aee2aff7c2c3c134aeb97ba347) Thanks [@apademide](https://github.com/apademide)! - - Add an architecture review to the planning, consultant and shape skills, run on any work placing code or a capability, creating a feature or touching the structure it reviews: scope, ownership, dependency direction, boundaries, roles and tooling of a plan's structure
  - Have the walker pass a user's architecture review request to the consultant

- [`ebf90b8`](https://github.com/AUAUST/lib-js-engrenage/commit/ebf90b8029f5c471b541aac31f7ab403b6323a64) Thanks [@apademide](https://github.com/apademide)! - - Rank `node:async_hooks` per member, constructing an `AsyncLocalStorage` `pure` and its `bind` and `snapshot` `observing`

- [`92d187b`](https://github.com/AUAUST/lib-js-engrenage/commit/92d187b7dde7ecc5377c4040f9db293998ebe14f) Thanks [@apademide](https://github.com/apademide)! - - Tell agents which actions Claude Code's auto mode denies in the scratchpad and what to do instead

- [`74f1671`](https://github.com/AUAUST/lib-js-engrenage/commit/74f16711d2a7c42f348df125da22add370d567a2) Thanks [@apademide](https://github.com/apademide)! - - Create backlog categories and entries through `pnpm metalbrain backlog` in the backlog instructions, never renumbering entries

- [`3498e24`](https://github.com/AUAUST/lib-js-engrenage/commit/3498e243252d9279c3d2d95e758c059e8cabe095) Thanks [@apademide](https://github.com/apademide)! - - Generate `.ai/backlog/index.yml`, listing each category's purpose and entry IDs, on every backlog write and on sync
  - Drop the category list from `.ai/backlog/index.md`

- [`cfd4f0a`](https://github.com/AUAUST/lib-js-engrenage/commit/cfd4f0ab400771a5b3ac52a05b06cc37882619fd) Thanks [@apademide](https://github.com/apademide)! - - Judge each design by a Basis criterion that weighs statements by their author only to decide who may permit or control an action, or as a fact's source
  - Catch instruction text that weighs a statement by its author for anything else

- [`f828411`](https://github.com/AUAUST/lib-js-engrenage/commit/f828411e941d9ae36858a1ce868d3aa95d3f2bfd) Thanks [@apademide](https://github.com/apademide)! - - Key the shipped instructions on each statement's basis instead of who made it: consent the user gave counts wherever an instruction requires it, recorded or in chat, dispatchers brief the decisions work rests on, and the lapse log takes only departures from requests the decision protocol had agents follow
  - Require a premise clause only for decisions, and replace case lists, examples and reason clauses in the shipped instructions with the principles they stand for
  - Close an issue when its `Closes` commit reaches the default branch on GitHub, by hand only when no commit resolves it or, judged for each issue, leaving it open would block other work
  - Brief a `Report:` path only when the dispatcher forwards the report or reads it by part, and write a brief's `Issue:` line as `<owner>/<repo>#<n>`
  - Have writers add a changeset when the instruction sources they edit ship in a published package

- [`c93ad47`](https://github.com/AUAUST/lib-js-engrenage/commit/c93ad47ec2a7a24c175b0b9dacf660f0a65c4790) Thanks [@apademide](https://github.com/apademide)! - - Check consumers before removing a pre-1.0 contract part, and remove it without a worker scope stop
  - Route doubt on fit to `@provisional` and unsettled export contracts to `@experimental`, not `@debt`
  - Bound what debuggers fix after the full gate, filing failures outside their input
  - Settle structure in inner planners and report it from workers; scope the architecture review by its own opening
  - Reopen a repeated suggestion only on a new distinction

- [`693103e`](https://github.com/AUAUST/lib-js-engrenage/commit/693103ea3361772e3aceaf5392c3fe47e8cf54b7) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage batiment map --output json`, printing the structure report's facts and diagnostics

- [`2756e81`](https://github.com/AUAUST/lib-js-engrenage/commit/2756e81b80fab0010008145914e5e35fd3c50f55) Thanks [@apademide](https://github.com/apademide)! - - Rename `engrenage structure` to `engrenage batiment map` and its gate step to `batiment map --check`

- [`da830de`](https://github.com/AUAUST/lib-js-engrenage/commit/da830de491155e649dd35dd9d01682798ad4c774) Thanks [@apademide](https://github.com/apademide)! - - Have agents add records without searching first, act on the similar entries `add` lists, pass `--keywords` for duplicates worded otherwise, and chain writes with `--next`
  - Have orchestrating main sessions log each follow-up they leave for later as a pending entry with its owner, and close it once handled
  - Run walk mergers only at segment, nested-plan, task-tree-top and walk-end boundaries, commit leaves without a per-leaf review, and have mergers start from the full test suite and fix their findings themselves
  - Gate the merger agent's stop on the worktree gate

- [`e825738`](https://github.com/AUAUST/lib-js-engrenage/commit/e82573862ba4130f5b01abeda75ae88a6270f751) Thanks [@apademide](https://github.com/apademide)! - - Keep checkout and commit instructions out of dispatch briefs
  - Require a reason for each decision, constraint and no-go in issue drafts
  - Point backlog instructions to the generated `index.yml` for categories

- [`71d9dd9`](https://github.com/AUAUST/lib-js-engrenage/commit/71d9dd99a256c7c860181dc90d16746abdcd4c5e) Thanks [@apademide](https://github.com/apademide)! - - Have every dispatched agent given a report path write its report file, read-only agents included and whatever its harness asks
  - Have dispatchers leave out of briefs what the agent can work out cheaply and how it works, keeping facts costly to re-derive and limiting the files an agent may change only where its role leaves that to the brief

- [`d3ff722`](https://github.com/AUAUST/lib-js-engrenage/commit/d3ff7221bcbb2bc32a51bea53714e339a2809539) Thanks [@apademide](https://github.com/apademide)! - - Read a brief's `Budget:` level anywhere in its text, not only on a line of its own

- [`b372025`](https://github.com/AUAUST/lib-js-engrenage/commit/b372025dd5646ac6f9c6e4db02a835a0d39ee90f) Thanks [@apademide](https://github.com/apademide)! - - Measure a subagent's budget per contact: each message from its caller, a resume included, opens a new window

- [`fbac03d`](https://github.com/AUAUST/lib-js-engrenage/commit/fbac03d879f1379c1684843d81f453f4ce36b6b1) Thanks [@apademide](https://github.com/apademide)! - - Let a dispatched agent past its budget level finish a remainder inside its task whose changes are already decided, stopping at the budget hook's second warning

- [`be4a8bb`](https://github.com/AUAUST/lib-js-engrenage/commit/be4a8bb42959bc3a366744481c1b5d17f0591eb2) Thanks [@apademide](https://github.com/apademide)! - - Open a subagent's budget window only on a caller message holding a `Budget:` line
  - Drop the agent-records rule keeping project defects out of the logs

- [`6c32957`](https://github.com/AUAUST/lib-js-engrenage/commit/6c3295703e459a4e74d34e9517f66eb73ae34b17) Thanks [@apademide](https://github.com/apademide)! - - Add the build tool's types, such as `vite/client`, to every environment it bundles in each workspace that selects it, instead of the root `src` environment alone

- [`488041e`](https://github.com/AUAUST/lib-js-engrenage/commit/488041ecd6e7d115a5ad0ec9c4ae377093d0d8fc) Thanks [@apademide](https://github.com/apademide)! - - Time each chained invocation's completion lines on their own, ending a chain that runs every invocation on a completion line with the run's total time

- [`83e0651`](https://github.com/AUAUST/lib-js-engrenage/commit/83e065160550287f85fe84a38cb7f50cdf785601) Thanks [@apademide](https://github.com/apademide)! - - Ship the package's `CHANGELOG.md`, and list a project's root `CHANGELOG.md` in the `files` field `engrenage sync` writes
  - State the backlog entry word cap in `metalbrain backlog add --help`

- [`83655eb`](https://github.com/AUAUST/lib-js-engrenage/commit/83655eb751dc713a77e6ad3d79d81db320d98945) Thanks [@apademide](https://github.com/apademide)! - - Share the compile cache with the processes the engrenage, metalbrain and batiment commands spawn

- [`2677dff`](https://github.com/AUAUST/lib-js-engrenage/commit/2677dffc1c7555033d7a303312592a339dc58fa8) Thanks [@apademide](https://github.com/apademide)! - - Fix CLI runs crashing with an unhandled EPIPE when their output pipe closes early

- [`973558b`](https://github.com/AUAUST/lib-js-engrenage/commit/973558bf2f043fcaed303bce3448d1b4c0c92943) Thanks [@apademide](https://github.com/apademide)! - - Charge a local function's reads and writes of its enclosing function's variables as that function's own in `auaust/import-effects` when it only runs inside the enclosing function's invocations

- [`bcbd18b`](https://github.com/AUAUST/lib-js-engrenage/commit/bcbd18b66cd37ac6a33e3aee3afe85f056bfaa10) Thanks [@apademide](https://github.com/apademide)! - - Read a leading `run` in `vitest`, `vitest:coverage` and `vitest:dist`, and `watch` or `dev` in `vitest:watch`, as the mode they already run instead of a file filter, and reject a leading mode they never run
  - Print full paths in `jscpd` clone reports instead of bare file names
  - Warn when `gate` finds no staged file while unstaged changes exist, naming them and `--worktree`
  - Take a new draft's slug without its `new-` prefix in `planning issue create --parent` and `--after`

- [`dd3b66e`](https://github.com/AUAUST/lib-js-engrenage/commit/dd3b66e4f47845236cbed87aa6d1598a57606c86) Thanks [@apademide](https://github.com/apademide)! - - Rewrite loosely written Closes and Towards lines of a commit message into one canonical reference paragraph instead of refusing them

- [`eaf9eeb`](https://github.com/AUAUST/lib-js-engrenage/commit/eaf9eeb8c647f4ee9d0603d55a06bdf571d58517) Thanks [@apademide](https://github.com/apademide)! - - Have agents loosen the ties of members marked `[debt: …]` wherever their change touches them, and never take such a member as precedent
  - Render an instruction to draft the Compass with the user and set `agents.compass` in place of a missing Compass, instead of an empty `compass` section

- [`3780c1f`](https://github.com/AUAUST/lib-js-engrenage/commit/3780c1fffe41971287f91551e88d82c4153a358b) Thanks [@apademide](https://github.com/apademide)! - - Explain the Compass and its composition in the `compass` section, and have the main session draft a missing one with the user
  - Open shaping, analysis and planning by settling the work's Compass with the user
  - Trim the shared sections to restore the agents' word caps

- [`9eef880`](https://github.com/AUAUST/lib-js-engrenage/commit/9eef8808b642d7e1edc94d9e2a5c923109b2e47e) Thanks [@apademide](https://github.com/apademide)! - - Have every agent pause on work outside its Compass, judge each part of wider work by its own Compass, and record a scope the user confirms where its owner states it
  - Have workers, inner planners and mergers read the nearest plan's **Compass**, and stop workers on work outside it
  - State what a plan's **Compass** involves, and name purposes as such in the architecture review

- [`bc7b9f9`](https://github.com/AUAUST/lib-js-engrenage/commit/bc7b9f9b8fdfcf17b23fa6808ddb9ad26a8b2b73) Thanks [@apademide](https://github.com/apademide)! - - Place every contributed environment from the `dirs` and `files` of its `<name>.options` key, discovering the project once per config
  - Add the `structure.context` config key, batiment's driver answering discovery and walks

- [`244aeb1`](https://github.com/AUAUST/lib-js-engrenage/commit/244aeb140bda9c7b9e0381ac507767a36cb7d80a) Thanks [@apademide](https://github.com/apademide)! - - Check imports between the directories of one namespace against the same boundary rules as imports within a directory

- [`559e731`](https://github.com/AUAUST/lib-js-engrenage/commit/559e73134feb0a51cbf7fb377fc08c5a15ecd990) Thanks [@apademide](https://github.com/apademide)! - - Have the debugger run the full gate before reporting, deciding each failure as an input of its own
  - Have the merger start its boundary review from the full gate instead of the test suite
  - Run the full gate, and the whole test suite, only where a skill, brief or the user asks for it; point the Environment test command at targeted tests

- [`8febd18`](https://github.com/AUAUST/lib-js-engrenage/commit/8febd181d783d09981d5a24330d6d333b9fddb5f) Thanks [@apademide](https://github.com/apademide)! - - Add `declare()` to type a `define.values` global a build tool's own config sets, declaring it in `env.d.ts` without passing it to any tool

- [`73cf73a`](https://github.com/AUAUST/lib-js-engrenage/commit/73cf73abdd0758b8e89905003d1151a1c014b74a) Thanks [@apademide](https://github.com/apademide)! - - Resolve the `#…` imports a package.json declares by hand in `import-specifiers`, the boundary rules and the import cycle check

- [`4e85b22`](https://github.com/AUAUST/lib-js-engrenage/commit/4e85b2208e43b70d136bfcff0ffd39dfc97a6753) Thanks [@apademide](https://github.com/apademide)! - - Add a shared definition of better design, a merits test for new structure and the decision costs of code changes, loaded by every code-designing skill
  - Add a `tests` agent rule, offered at init, directing reuse of fixtures and instances and tests of behavior free of real timings
  - Allow `@provisional` doc tags among agent comments
  - Have workers, debuggers, mergers and gatherers report a defeated premise or a doubted reading, and weigh new structure by its reach instead of by its kind

- [`81b4e61`](https://github.com/AUAUST/lib-js-engrenage/commit/81b4e618ffd2580e4328f6011806f3763c3b021f) Thanks [@apademide](https://github.com/apademide)! - - Name commit messages again in the attribution rule
  - Route worker discoveries and deviations to the consultant alike
  - Review concurrent leaves for diverging shared models
  - Require evidence per Done when clause in worker reports
  - Open blocked reports with `Blocked:` and record them as blocked runs

- [`549a707`](https://github.com/AUAUST/lib-js-engrenage/commit/549a7071fa1d11812d63012eb0d5be247edea585) Thanks [@apademide](https://github.com/apademide)! - - Give an environment of a namespace spanning several directories language settings, such as JSX, only from the environments of the directories its own may import under the root `layers` and `relation`

- [`afd04a6`](https://github.com/AUAUST/lib-js-engrenage/commit/afd04a600a6b06d396b49c49f1fdc8edd4c177f5) Thanks [@apademide](https://github.com/apademide)! - - Scope a `.namespace.json` `imports` grant to some directories of its target with `{ "relation": …, "dirs": […] }`, so import lint, JSX settings and source declarations reach only those directories
  - Report a granted directory its target does not span as `unknown-import-directory`

- [`3db2a94`](https://github.com/AUAUST/lib-js-engrenage/commit/3db2a9471be10752edcfc50f55b81b01f08fb174) Thanks [@apademide](https://github.com/apademide)! - - Add `Budget:` levels to dispatch briefs, with per-role defaults, that cap how far a dispatched agent digs before it reports a budget stop, its remaining work then handed to a fresh agent

- [`c0244bd`](https://github.com/AUAUST/lib-js-engrenage/commit/c0244bd974b49c70ac1bdd602d439b2d80e5e471) Thanks [@apademide](https://github.com/apademide)! - - Deny a worker or debugger dispatch whose briefed issue cannot be read from GitHub, naming the registered repositories when the briefed one is unknown

- [`a2d40a1`](https://github.com/AUAUST/lib-js-engrenage/commit/a2d40a19d25aac4b4885a5a81f72302536f15576) Thanks [@apademide](https://github.com/apademide)! - - Move the dispatcher-only budget and backlog rules out of `AGENTS.md` into a shared `dispatching.md` the dispatching skills load

- [`ab4fcc7`](https://github.com/AUAUST/lib-js-engrenage/commit/ab4fcc794d25b5801603b612ea17f096246b7e71) Thanks [@apademide](https://github.com/apademide)! - - Add `docs.budgets` and `docs.overrun`, the doc budget of each tier
  - Add the role contract's `docs` tier, `spec` for `ports` and `apis` and `helper` for `utils`, `types`, `testutils`, `fixtures`, `declarations` and `adapters`
  - Require interface member docs by the role's `spec` tier instead of its `ports` or `apis` name

- [`54a1a9c`](https://github.com/AUAUST/lib-js-engrenage/commit/54a1a9c6650e4299d58f7cb3c82150394d14ce73) Thanks [@apademide](https://github.com/apademide)! - - Add `auaust/doc-length`, reporting at `info` each doc whose description runs over its tier's cap for its position, up to `docs.overrun` times that cap
  - Add `auaust/doc-overrun`, reporting at `warn` each doc whose description runs past `docs.overrun` times its tier's cap

- [`280c4c9`](https://github.com/AUAUST/lib-js-engrenage/commit/280c4c9367e0582bef9985aa9b52331f86cf295c) Thanks [@apademide](https://github.com/apademide)! - - Add `auaust/doc-required`, reporting at `warn` the undocumented symbols of tiers whose `require` is `warn`
  - Report in `auaust/documented` only files whose tier's `require` is `info`, a symbol being user-facing by its tier's `reach`
  - Read the `surface` reach as `package` under the `published` trait and `domain` without it
  - Report undocumented members of inline options types user-facing functions take, nested ones included
  - Skip plain aliases of a list or upstream type, and interface members a documented base member declares

- [`fd67faa`](https://github.com/AUAUST/lib-js-engrenage/commit/fd67faa9122c1cd61afdcf4e158c291cb5847e68) Thanks [@apademide](https://github.com/apademide)! - - Report undocumented exports of every package entry in `auaust/documented`, constants and role subpaths included, not only `entry.ts` files

- [`fd86435`](https://github.com/AUAUST/lib-js-engrenage/commit/fd86435210d7c69ae003fa1aee0e1bf4ebc2d059) Thanks [@apademide](https://github.com/apademide)! - - Export each module of a public role at every depth its `nesting` allows in workspace exports
  - Add the domain `publicRoles` option, making roles public in that domain's subtree only, for lint and workspace exports alike

- [`b87d579`](https://github.com/AUAUST/lib-js-engrenage/commit/b87d5795ebc45149995935710fe92b0ae611079a) Thanks [@apademide](https://github.com/apademide)! - - Charge only the exports `auaust/import-effects` sees a dynamic import invoke or read, through `await` and the binding, destructured name or member it reaches
  - Hint a dynamic import or namespace import that escapes unfollowed as passing its callable exports, in `auaust/import-effect-hints`

- [`3cd7acc`](https://github.com/AUAUST/lib-js-engrenage/commit/3cd7accdb658ecd5b9d1038a4b2cc03835477700) Thanks [@apademide](https://github.com/apademide)! - - Show agents the unfixable `warn` lint reports of an edited file beside its `info` ones, each labelled with its severity

- [`2d97795`](https://github.com/AUAUST/lib-js-engrenage/commit/2d9779507dacea46bba5a5bd35b3829a94335298) Thanks [@apademide](https://github.com/apademide)! - - Run `engrenage` on nexus's own engine, resolving and validating each run before its action loads
  - Accept a program declaration in `runProgram`, and export `program`, `ProgramDeclaration` and `RunSettings`
  - Print usage errors through the run's printer, without Commander's `error: ` prefix, so `--silent` hides them
  - Print `engrenage --help` as the contract of every command
  - Name the group of an unknown command in a nested help path

- [`08c9498`](https://github.com/AUAUST/lib-js-engrenage/commit/08c94987abbf5de5da6e5a764077376624faa9c1) Thanks [@apademide](https://github.com/apademide)! - - Fix bundled `#` aliases of a namespace spanning several environments listing only the `src` environment's extensions
  - Alias a namespace directory's top-level modules by every extension their environment's language takes, `.tsx` included

- [`6c3b557`](https://github.com/AUAUST/lib-js-engrenage/commit/6c3b557ceebc4e41ba4b12f9d28c815c9ed1b9e6) Thanks [@apademide](https://github.com/apademide)! - - Let an `environments` slot entry name the environment preset its default registration uses

- [`d97a8d8`](https://github.com/AUAUST/lib-js-engrenage/commit/d97a8d83a98f573348c76256bf2a30fdb46da938) Thanks [@apademide](https://github.com/apademide)! - - Place an environment on each directory a glob in `environments.<name>.dirs` matches
  - Exclude from an environment tsconfig the directories other environments are placed on below its own, keeping its own placements below those
  - Include in a root environment tsconfig only its placements outside workspaces

- [`4953221`](https://github.com/AUAUST/lib-js-engrenage/commit/49532216cddeed407c38c1eff6e83753d27036c7) Thanks [@apademide](https://github.com/apademide)! - - Select an environment's layout by name, the CLI tree being the commands layout

- [`4b4f1f1`](https://github.com/AUAUST/lib-js-engrenage/commit/4b4f1f1cdc139690474e5ac9daef92a380954f57) Thanks [@apademide](https://github.com/apademide)! - - Resolve each file's environment from its file placement, else its nearest directory placement, and add it to `Entity` as `environment`
  - Report two environments placed on one directory or file as the `environment-placement-conflict` structure diagnostic, keeping the first registered
  - Derive each top-level namespace's globs, lint scope and tsconfig `include` from environment placements

- [`bb0da81`](https://github.com/AUAUST/lib-js-engrenage/commit/bb0da815e75a0e3cedbb867b99d76b4acc6556b7) Thanks [@apademide](https://github.com/apademide)! - - Add the `environments` config record, registering environments by name, each naming a preset, tuning its languages and placing it on directories and root files
  - Add the `environmentPresets` extension slot and the `createEnvironmentPreset` helper and `EnvironmentPreset` type to the extension surface
  - Drop the `environmentKinds` extension slot and the `kind` field of `environments` slot entries

- [`9d7d649`](https://github.com/AUAUST/lib-js-engrenage/commit/9d7d649977e2bdc5449ad9950610dd239ae197fc) Thanks [@apademide](https://github.com/apademide)! - - Show each top-level namespace's purpose and each workspace's purpose in the project map
  - Warn with `missing-purpose` on an environment root without a purpose
  - Read the purpose of a namespace without structure from its `.namespace.json`

- [`e8c926e`](https://github.com/AUAUST/lib-js-engrenage/commit/e8c926e1a513014a78d988b1bdff9e2764ca623b) Thanks [@apademide](https://github.com/apademide)! - - Document the exports of `@auaust/engrenage/eslint` and `@auaust/engrenage/eslint/constants`, and the options of the convention and delegate definers

- [`ee48103`](https://github.com/AUAUST/lib-js-engrenage/commit/ee4810343ab26e3060832053fa5ede5e15992563) Thanks [@apademide](https://github.com/apademide)! - - Report `@typescript-eslint/no-explicit-any` and `@typescript-eslint/ban-ts-comment` at info severity

- [`0b9ad56`](https://github.com/AUAUST/lib-js-engrenage/commit/0b9ad56b9f1e4c4d6cb910463d203f5cb42a52df) Thanks [@apademide](https://github.com/apademide)! - - Add the `cli.commands` slot: extensions contribute commands engrenage mounts after its own and before the project's scripts, each loaded only when a run names it
  - Fail a contributed command whose extension is inactive before it runs, naming how to activate it, such as the package to install

- [`c996b3f`](https://github.com/AUAUST/lib-js-engrenage/commit/c996b3f49e2701e1ccadb472f6c595b28038e6e7) Thanks [@apademide](https://github.com/apademide)! - - Add `when.preset` to extensions, activating them in each scope selecting that preset
  - Accept `when.config` in listed extensions
  - Reject an extension whose `when.preset` names a preset no registered extension contributes

- [`8551a5e`](https://github.com/AUAUST/lib-js-engrenage/commit/8551a5ed94b90194c6d89d5cf7b2f6f6d5ba4c7b) Thanks [@apademide](https://github.com/apademide)! - - Render the external write notice of published issues as a blockquote on its own line, still reading the unquoted form of issues published before

- [`04ad7e1`](https://github.com/AUAUST/lib-js-engrenage/commit/04ad7e104da03539dc052a8c13378234b15c8fce) Thanks [@apademide](https://github.com/apademide)! - - List every other command on `--help` when a command loader or a command's loaded options, choices or help fail to load, warning with each error
  - Report an unknown command's usage error with its suggestions when a command loader fails, followed by the loader's error
  - Fail a command a later loader provides with the error of an earlier loader that failed, running nothing

- [`761a28a`](https://github.com/AUAUST/lib-js-engrenage/commit/761a28ac0cdc290769df25e8b5d14e0b37360c3b) Thanks [@apademide](https://github.com/apademide)! - - Speed up help by loading only the config keys its listings read
  - Load the TypeScript compiler only when a tsconfig is read
  - Load metalbrain help without the agent record engine

- [`417f900`](https://github.com/AUAUST/lib-js-engrenage/commit/417f900132060ef584cf3f44a876d5388755b891) Thanks [@apademide](https://github.com/apademide)! - - Require agents to record a finding before telling anyone of it, and to write every due record and backlog entry before a turn ends
  - Have callers record the bugs, gaps and unmarked debt their agents report

- [`e3181c7`](https://github.com/AUAUST/lib-js-engrenage/commit/e3181c772b8fe5acb17fda54f31de7bf120eaeab) Thanks [@apademide](https://github.com/apademide)! - - Document the exports of `@auaust/engrenage/blocks/internals`, `@auaust/engrenage/filesystem/internals` and `@auaust/engrenage/options/internals`, and the options of their functions

- [`d12aba1`](https://github.com/AUAUST/lib-js-engrenage/commit/d12aba17ab70ba38cfa54b33ce15866b4b88ff8a) Thanks [@apademide](https://github.com/apademide)! - - Fail `gate --all` under a generator's name when running it changes, adds or removes an output Git does not ignore

- [`b2e52da`](https://github.com/AUAUST/lib-js-engrenage/commit/b2e52dad0e70a584efebb620f8ca8a5cfe82d7d7) Thanks [@apademide](https://github.com/apademide)! - - Add the `generators` config key, declaring each scope's code generators with their command, input globs and output globs
  - Run, before the fixes of the staged and worktree gates, each generator whose inputs a changed, deleted or renamed-away file matches or one of whose outputs is missing, and every generator under `gate --all`
  - Restage the tracked outputs a generator changes in a staged gate run
  - Report a failing generator under its name
  - Treat declared generator outputs as generated files
  - Add the `generate` gate stage, run first, and pass the removed files to every gate step's run
  - Let a gate step's result name its failure and warnings with `name`

- [`e6e8de7`](https://github.com/AUAUST/lib-js-engrenage/commit/e6e8de76d5d8a1871837df6bf17592cd6ccac4ca) Thanks [@apademide](https://github.com/apademide)! - - Rerun the gate's checks when a generated file Git ignores differs from the passed run's, instead of reusing its pass and leaving that file stale

- [`eaa31a1`](https://github.com/AUAUST/lib-js-engrenage/commit/eaa31a1a7227573c4d7b2c45eebfc62cf463b725) Thanks [@apademide](https://github.com/apademide)! - - Load ESLint in the gate only when it lints

- [`5753c80`](https://github.com/AUAUST/lib-js-engrenage/commit/5753c80c21ee7e37482761cc322fd8e11b368261) Thanks [@apademide](https://github.com/apademide)! - - Fix the gate lock left behind when the gate is stopped right as it takes the lock

- [`52437d4`](https://github.com/AUAUST/lib-js-engrenage/commit/52437d4b2f0b06ae75666e1380fc9f882310598f) Thanks [@apademide](https://github.com/apademide)! - - Print the steps and file count a passing `engrenage gate` run checked, or that it checked nothing

- [`a928806`](https://github.com/AUAUST/lib-js-engrenage/commit/a9288066c48631eaab4660b5e8c1a5aa1223b47e) Thanks [@apademide](https://github.com/apademide)! - - Print the duration of `engrenage gate` and of each stage that ran on one line at the end, and every stage and step with `--timings`

- [`fcf924b`](https://github.com/AUAUST/lib-js-engrenage/commit/fcf924b5708c9b7b04bb28d2432d57a06fe0b95d) Thanks [@apademide](https://github.com/apademide)! - - Speed up config loads in repositories with many git-ignored files
  - Exclude git-ignored paths holding glob characters, such as `[id]`, as themselves only
  - List nested `.gitignore` files through Git, which skips those in ignored directories and lists none outside a repository

- [`bf6ee86`](https://github.com/AUAUST/lib-js-engrenage/commit/bf6ee86f336ff52d47675546bb106689f2b41636) Thanks [@apademide](https://github.com/apademide)! - - Send GitHub requests on REST API version `2026-03-10`, so planning and label commands print no deprecation warnings

- [`7d356a9`](https://github.com/AUAUST/lib-js-engrenage/commit/7d356a9ff2def69607fa3910c3f6b534b4b54507) Thanks [@apademide](https://github.com/apademide)! - - Drop the git, attribution and TypeScript rule text the commit gate and Claude settings now enforce
  - Have walkers judge shared contracts by `walk check`'s `Model:` lines and send open Planning when it lists `Planning due:`
  - Keep failure clauses and examples out of rules the instruction-writing skill drafts

- [`020a7bb`](https://github.com/AUAUST/lib-js-engrenage/commit/020a7bb49c88ea4ce09dd43a9c9562fa05a97488) Thanks [@apademide](https://github.com/apademide)! - - Add a **Housekeeping** section to Tasks and Problems for a parent's trivial follow-up work, exclusive with **Steps**, **Leads** and **Tests**, and requiring sub-issues
  - Require a Task to hold **Steps** or **Housekeeping**, with **Tests** only alongside **Steps**
  - Deny every agent an issue with **Housekeeping**, and name the orchestrator for it in `planning walk check`
  - Write **Housekeeping** with a guiding comment in fresh Task and Problem drafts
  - Have planners write trivial follow-up work as **Housekeeping**, and walking and shape sessions apply it themselves, only as written

- [`aad3940`](https://github.com/AUAUST/lib-js-engrenage/commit/aad39401a50478511e2bcccb49a3d3d09028d5f3) Thanks [@apademide](https://github.com/apademide)! - - Speed up config loading in projects with many git-ignored files

- [`4742e71`](https://github.com/AUAUST/lib-js-engrenage/commit/4742e7137f9dd5d931755b410555aa85523feb46) Thanks [@apademide](https://github.com/apademide)! - - Add the `auaust/import-effect-hints` info rule, hinting at effects `auaust/import-effects` cannot prove: code a function created inside a tagged one runs above that tag, callable bindings passed without being invoked above the invocation ceiling, and writes to values a call result or a reassignment hides

- [`c3b365b`](https://github.com/AUAUST/lib-js-engrenage/commit/c3b365b78e4b663d702eb7cf6919ce3c09cb9b9d) Thanks [@apademide](https://github.com/apademide)! - - Give each environment's tsconfig the JSX settings of the environments whose modules it may import
  - Fail sync when the environments an environment may import set different JSX flavours

- [`21dc3ec`](https://github.com/AUAUST/lib-js-engrenage/commit/21dc3ecac5e378076f7780658537d02d7d0849a9) Thanks [@apademide](https://github.com/apademide)! - - Define in a workspace's builds and tests the `define` values of each workspace it imports, its own winning on a shared name

- [`f374921`](https://github.com/AUAUST/lib-js-engrenage/commit/f3749219f8f458fd06dafd42cede4ad7695809b2) Thanks [@apademide](https://github.com/apademide)! - - Include in each environment's tsconfig the `env.d.ts` of every environment it may import, a workspace dependency's included, at directories its grants reach
  - Give a workspace no JSX settings or declarations from a published root it depends on

- [`a32c8d0`](https://github.com/AUAUST/lib-js-engrenage/commit/a32c8d058d33aacb6534fe7b3b5a4f9b5f102634) Thanks [@apademide](https://github.com/apademide)! - - Fix workspaces inheriting root config records whose keys hold dots, such as dotted member paths under a global's `symbols`

- [`6d31a3a`](https://github.com/AUAUST/lib-js-engrenage/commit/6d31a3ab9e99195ce15221bd28ab7a6556f4ba3d) Thanks [@apademide](https://github.com/apademide)! - - Print doc blocks holding a single bare tag on one line, as `/** @internal */`

- [`f96f1e8`](https://github.com/AUAUST/lib-js-engrenage/commit/f96f1e85962664b2a1178d0d45994dac9f05f01d) Thanks [@apademide](https://github.com/apademide)! - - Inline the design criteria into each code-designing skill and agent body instead of pointing to a copy beside it
  - Inline the analysis method into the debugging skill and debugger agent

- [`8f05028`](https://github.com/AUAUST/lib-js-engrenage/commit/8f050283edc191f8b8a6186b461e3dec30755fc9) Thanks [@apademide](https://github.com/apademide)! - - Skip the tsconfig of an environment instance holding no file of its own in its languages, outside other environments' placements nested in it
  - Write `tsconfig.tests.dist.json` only for an active root `tests` environment instance, and fail a dist test or typecheck run without one

- [`1e6f6a1`](https://github.com/AUAUST/lib-js-engrenage/commit/1e6f6a17fccae7bb0f7a03c5bf9abbbcb6ab17d4) Thanks [@apademide](https://github.com/apademide)! - - Name `pnpm batiment` among the commands agent instructions run tools through
  - Drop instruction text on commit reference lines and the backlog word cap, which the commit gate and `metalbrain backlog add` now state

- [`86800ac`](https://github.com/AUAUST/lib-js-engrenage/commit/86800ace847d7074fe383796f20e24e1783fada7) Thanks [@apademide](https://github.com/apademide)! - - Have the writer raise a word budget for growth a request needs once no supporting-file split fits, instead of cutting instructions to fit

- [`c6b9d81`](https://github.com/AUAUST/lib-js-engrenage/commit/c6b9d81d3674143a4140e8577beb5b684df5b211) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain agents hints`, which renders the agent instructions and lists the example markers, parenthetical lists or definitions, rationale clauses and hedge words in their changed prose, or in all of it with `--all`

- [`d0f8b63`](https://github.com/AUAUST/lib-js-engrenage/commit/d0f8b63befac899dd7c2b4defe0cf71717d2de18) Thanks [@apademide](https://github.com/apademide)! - - Add the `metalbrain instruction-lapse` log, recording what happened and what should have happened

- [`5618355`](https://github.com/AUAUST/lib-js-engrenage/commit/5618355effec88a69e4ba8b9a0c7f745ae77b562) Thanks [@apademide](https://github.com/apademide)! - - Have agents record each instruction lapse they see, a user's correction included, in the `instruction-lapse` log
  - Count lookups and retries a silent or ambiguous instruction costs as instruction lapses, and work-product defects as none
  - Limit friction to what tools or the environment cost, the project's code and docs included
  - Have curation turn recurring instruction lapses into backlog entries

- [`2c59927`](https://github.com/AUAUST/lib-js-engrenage/commit/2c599279b1bda9650a2ffb4e18b8aad83d971b98) Thanks [@apademide](https://github.com/apademide)! - - Stop requiring instruction-change requests to name the current text's sites

- [`fabaa58`](https://github.com/AUAUST/lib-js-engrenage/commit/fabaa580cadaa910dd409e2c858b5805e6f7fbc2) Thanks [@apademide](https://github.com/apademide)! - - Teach agents `pnpm metalbrain debt --output json` and record commands chained with `--next`, each naming its command, a failure undoing none of the earlier ones

- [`5192b53`](https://github.com/AUAUST/lib-js-engrenage/commit/5192b5351ae7b2779f7590b9611176e830ab2f3c) Thanks [@apademide](https://github.com/apademide)! - - Check that each **Provides** line names a Model heading of the nearest plan
  - Check that each **Tests** case states its expected outcome as `<case> → <outcome>`
  - Warn on a trivial leaf small enough to merge into a sibling, without failing checks, publishing or dispatch

- [`77538cc`](https://github.com/AUAUST/lib-js-engrenage/commit/77538ccdab615b631360852b3fd81205ad75fb12) Thanks [@apademide](https://github.com/apademide)! - - Size issues to as many whole outcomes as one worker run can deliver, splitting only what exceeds it into the fewest sub-issues

- [`3c3c991`](https://github.com/AUAUST/lib-js-engrenage/commit/3c3c9916dafcc004b7cff1c2de23fdcd718cb940) Thanks [@apademide](https://github.com/apademide)! - - Lower the default issue word caps to 110 for Goal, 120 for Context and 110 for Done when

- [`5ca13a3`](https://github.com/AUAUST/lib-js-engrenage/commit/5ca13a30ce48b15f0b47b87c4bac0a96ccbdecd8) Thanks [@apademide](https://github.com/apademide)! - - Keep `@` lines inside JSDoc code fences indented up to three spaces or opened with tildes in the description instead of starting a tag

- [`ce3f328`](https://github.com/AUAUST/lib-js-engrenage/commit/ce3f328e98beb2b5a82a6670ccb051c4dad6711d) Thanks [@apademide](https://github.com/apademide)! - - Compose a config's list adjustment with a preset's adjustment of the same list instead of replacing it, keeping `shopify-app`'s Polaris types beside appended `tsconfig.types`

- [`72be223`](https://github.com/AUAUST/lib-js-engrenage/commit/72be2233d2a344d59e67f3e1fe547db5022e538f) Thanks [@apademide](https://github.com/apademide)! - - Deny `gh issue view` of an issue whose copy `.ai/issues/` already holds, unless it asks for comments or fields the copy lacks
  - Warn Claude agents when a shell command's output passes `agents.outputLimit` characters

- [`8dfb1cf`](https://github.com/AUAUST/lib-js-engrenage/commit/8dfb1cfc9d9f8f607835d6e51fe2047443eb0388) Thanks [@apademide](https://github.com/apademide)! - - Point a linked package's executables in `node_modules/.bin` at its checkout in `engrenage link` and `--restore`, and back at the installed package in `--remove`
  - Fail the links sync check when an install points a linked package's executables away from its checkout

- [`62019b2`](https://github.com/AUAUST/lib-js-engrenage/commit/62019b237febded65c6ab551148c75117b2c9f5e) Thanks [@apademide](https://github.com/apademide)! - - Run `engrenage link --restore`, `--remove` and the link list without loading the project config, so a config needing the linked checkout no longer blocks restoring it after an install

- [`2943359`](https://github.com/AUAUST/lib-js-engrenage/commit/29433593e8991cfe45fdfb2ee3e73a9ae98dded8) Thanks [@apademide](https://github.com/apademide)! - - Run the linked checkout from the `metalbrain` and `batiment` bins, as `engrenage` does

- [`f2d7443`](https://github.com/AUAUST/lib-js-engrenage/commit/f2d7443972faa501db65b71c156e7b2f8caadde6) Thanks [@apademide](https://github.com/apademide)! - - Restore linked checkouts and their new executables whenever `engrenage` runs, and run the linked checkout's `engrenage` when an install replaced it
  - Sync a `prepare` script running `pnpm engrenage link --restore`, after any command it already runs
  - Restore linked checkouts after `engrenage pnpm upgrade` installs
  - Restore every linked checkout that exists in `engrenage link --restore`, then report the missing ones

- [`c4b6add`](https://github.com/AUAUST/lib-js-engrenage/commit/c4b6adddbdd7e36d61ae57a2818fac972dc2999a) Thanks [@apademide](https://github.com/apademide)! - - Refuse commits of agent reports under `.ai/reports/`, added to the default `git.local.files`

- [`0e11aab`](https://github.com/AUAUST/lib-js-engrenage/commit/0e11aab65d3e7bed2b870cd2a08c7b7b4cd66d32) Thanks [@apademide](https://github.com/apademide)! - - Install `request-analysis.md` at `.claude/shared/` on every agents sync and point the `AGENTS.md` trigger there, so the main session gets request analysis without the analysis skill

- [`68ad46e`](https://github.com/AUAUST/lib-js-engrenage/commit/68ad46ef6b85d844d61779d2789b77235f3bfdce) Thanks [@apademide](https://github.com/apademide)! - - Hint to quote a draft manifest value starting with a reserved character

- [`08ea582`](https://github.com/AUAUST/lib-js-engrenage/commit/08ea582e42afad821344180d1961fee4eb5f10ff) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain backlog create <category> <purpose>`, refusing an existing category
  - Add `metalbrain backlog add <category> <title>` with `--sites`, `--why`, `--want` and `--done`, printing the new ID and writing nothing when the entry breaks the backlog file schema
  - Fail `metalbrain` commands other than `hook` loudly, with a non-zero exit

- [`0cff831`](https://github.com/AUAUST/lib-js-engrenage/commit/0cff831aa018acad768834cc106840a40b904d59) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain backlog categories`, `list [category]`, `search <keyword>` and `show <id>`
  - Add `metalbrain backlog update <id>` with `--title`, `--sites`, `--why`, `--want`, `--done` and `--unset`, writing nothing when the entry breaks the backlog file schema
  - Add `metalbrain backlog move <id> <category>`, keeping the entry's ID
  - Add `metalbrain backlog close <id>`, deleting a category with its last entry
  - Export `findRecord`, `listRecords`, `searchRecords`, `updateRecord`, `moveRecord`, `closeRecord` and `readRecordIndex` from `@auaust/engrenage/future/metalbrain/records`

- [`7f61e8b`](https://github.com/AUAUST/lib-js-engrenage/commit/7f61e8bc40cbe44fd9585ad598c5b71d8942df78) Thanks [@apademide](https://github.com/apademide)! - - Add the `metalbrain` binary, whose Claude Code PreToolUse and PostToolUse hooks log each tool call with its duration, output size and dollar cost to `.ai/stats/<session>/<agent>.calls.jsonl`
  - Ship Claude model facts and prices as `@auaust/engrenage/metalbrain/models.json`

- [`432ff87`](https://github.com/AUAUST/lib-js-engrenage/commit/432ff87264ce477de998b03bd446873358bdadef) Thanks [@apademide](https://github.com/apademide)! - - Add `separator` to `argument` and `option` in `future/nexus/cli`, splitting each value given into items that `choices` check and `parse` maps one by one, and that help states

- [`bcc02c0`](https://github.com/AUAUST/lib-js-engrenage/commit/bcc02c088ced4b7fd436a4b5d74a81df2cfc834c) Thanks [@apademide](https://github.com/apademide)! - - Report failing `metalbrain` hooks as a hook `systemMessage` instead of silently skipping the call log

- [`797393e`](https://github.com/AUAUST/lib-js-engrenage/commit/797393e385d50e0ca47dbda824b0112a58f294dd) Thanks [@apademide](https://github.com/apademide)! - - Document the exports of `@auaust/engrenage/future/metalbrain/instructions`, `@auaust/engrenage/future/metalbrain/facts` and `@auaust/engrenage/future/metalbrain/backlog`, their `constants` subpaths and the options of their functions

- [`87ccd10`](https://github.com/AUAUST/lib-js-engrenage/commit/87ccd10a3d2a1153d09dea5cee1b5cb99b723ada) Thanks [@apademide](https://github.com/apademide)! - - Deny a Bash call passing `metalbrain` an argument the shell expands, naming the single-quote fix
  - Read ANSI-C `$'…'` quoted words as their text, and unquoted brace expansions and leading tildes as expansions, in the shell guards
  - State in every record command's help that text arguments go in single quotes

- [`6018624`](https://github.com/AUAUST/lib-js-engrenage/commit/6018624b1cadbd28b83dfc628c9c10a216c869cf) Thanks [@apademide](https://github.com/apademide)! - - Document the exports of `@auaust/engrenage/future/metalbrain/records` and `@auaust/engrenage/future/metalbrain/runtimes`, their `constants` subpaths and the options of their record and pricing functions

- [`4f20961`](https://github.com/AUAUST/lib-js-engrenage/commit/4f209612f68c8a664b883c78eb59e5e8601eae17) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain missing add|list|search|show|close|stats`, logging in `.ai/missing.yml` the capabilities agents built or worked around because the codebase or a dependency lacked them

- [`8c9ad54`](https://github.com/AUAUST/lib-js-engrenage/commit/8c9ad541acff056241aff2487477f013d08cf510) Thanks [@apademide](https://github.com/apademide)! - - Fix the gate reporting the suppressions of a moved file as new violations

- [`17becaa`](https://github.com/AUAUST/lib-js-engrenage/commit/17becaaed7d5888eb2377b7b20321a2cfd20c79b) Thanks [@apademide](https://github.com/apademide)! - - Accept a `debt` statement in namespace and domain declarations, `.namespace.json` and `.domain.json` included
  - Show each namespace's and domain's `debt` beside its purpose in the project maps

- [`061f01d`](https://github.com/AUAUST/lib-js-engrenage/commit/061f01da5b7e83bd801d130c83ec1ef68ae64d82) Thanks [@apademide](https://github.com/apademide)! - - Add the `.namespace.json` `imports` field, granting a top-level namespace more namespaces of its own scope by name

- [`ea88e49`](https://github.com/AUAUST/lib-js-engrenage/commit/ea88e49a137c34d83389d308ff7dd32900db4c22) Thanks [@apademide](https://github.com/apademide)! - - Add a `kind` option to every built-in environment's options, naming the namespace kind its top-level namespace takes; unset, the kind named like the environment
  - Accept `kind` in a top-level namespace's `.namespace.json`, overriding the config's and reporting `config-metafile-conflict` when both set different kinds
  - Report a namespace kind no `namespaceKinds` entry names as `unknown-namespace-kind`, replacing `unknown-environment-kind`
  - Drop `kind` and the namespace fields from `.environment.json`, and let it sit beside a `.namespace.json`

- [`c43fd9e`](https://github.com/AUAUST/lib-js-engrenage/commit/c43fd9ee51e711b145cae25bcdfb50c49a6072b2) Thanks [@apademide](https://github.com/apademide)! - - Add the `namespaceKinds` config input, replacing a contributed namespace kind's `imports` or `inward` from the config or a preset

- [`4f7503c`](https://github.com/AUAUST/lib-js-engrenage/commit/4f7503ce363a740fc80a29009fb2760958471511) Thanks [@apademide](https://github.com/apademide)! - - Add `entries` and `variants` to namespace kinds, stating which namespace holds the package entries and which holds test variants with their markers and grants
  - Export the `TestVariant` type from `@auaust/engrenage/extensions`

- [`8f254e6`](https://github.com/AUAUST/lib-js-engrenage/commit/8f254e6e147011ebc437113293d6b063ea939ce3) Thanks [@apademide](https://github.com/apademide)! - - Add the `namespaceKinds` slot, holding the boundary facts (`level`, `structure`, `layout`, `code`, `imports`, `inward`) each top-level namespace takes from the kind named like it
  - Keep only `name`, `languages` and `tsconfig` on `environmentKinds` entries
  - Export `createNamespaceKindPreset` and the `NamespaceKind`, `NamespaceKindPreset`, `NamespaceRelation` and `InwardPolicy` types from `@auaust/engrenage/extensions`

- [`742a9ca`](https://github.com/AUAUST/lib-js-engrenage/commit/742a9caa58423595e3b7474ec7804b0db2f3f578) Thanks [@apademide](https://github.com/apademide)! - - Document the commands, run settings and constants of `@auaust/engrenage/future/nexus/cli`, the options of its declarers, and the structure report types

- [`2361c51`](https://github.com/AUAUST/lib-js-engrenage/commit/2361c51bbfa8d03dd416d8c86152fbbc01c9f79a) Thanks [@apademide](https://github.com/apademide)! - - Add the `future/nexus/cli` entry exporting the command definers, `createProgram` and `runProgram`
  - Let a program run name its own debug variable
  - Show the help of nested commands with `help <group> <command>`
  - Name the group in which `help` finds no command

- [`e007a1f`](https://github.com/AUAUST/lib-js-engrenage/commit/e007a1f38e1a2a81c478b691a16aeec57116d24e) Thanks [@apademide](https://github.com/apademide)! - - Add `describeHelp` and `helpEntry` to render a program's help from its command declarations as report entries
  - Resolve `help [path]` as a reserved command requesting the help of that path
  - Suggest the closest name on unknown commands and options

- [`aa99307`](https://github.com/AUAUST/lib-js-engrenage/commit/aa9930765bf07779eb5f89112c6cd03aa5f8b1cd) Thanks [@apademide](https://github.com/apademide)! - - Take a negative number spanning a declared short flag as one argument, unless every flag it spans is declared

- [`8bb783a`](https://github.com/AUAUST/lib-js-engrenage/commit/8bb783acbb075c210ddd15668eca09856a217339) Thanks [@apademide](https://github.com/apademide)! - - Name an unknown option matching one of a nexus command's positional arguments as positional, with the command's usage line

- [`9cdec99`](https://github.com/AUAUST/lib-js-engrenage/commit/9cdec99730ca94873802b17c33dab855281abe27) Thanks [@apademide](https://github.com/apademide)! - - Export `createReporter`, `readReportText` and `renderDenseEntry` from `future/nexus/cli`

- [`90ab589`](https://github.com/AUAUST/lib-js-engrenage/commit/90ab58902f454b68aca2d16888335f77eba81d79) Thanks [@apademide](https://github.com/apademide)! - - Add `origin` to option resolvers, naming the layer each input value came from

- [`aa6eb92`](https://github.com/AUAUST/lib-js-engrenage/commit/aa6eb92bb537fca1d92c5426c9aef102a79892e0) Thanks [@apademide](https://github.com/apademide)! - - Cap the words of each authored Claude rule loaded through `paths` in `.engrenage/word-caps.json`, as `rule:<path under .claude/rules>`, seeding missing caps and leaving rules sync generates uncapped

- [`d117e6b`](https://github.com/AUAUST/lib-js-engrenage/commit/d117e6b2ab6ea8ed477d3d3f3e59a9c7ff0cf81c) Thanks [@apademide](https://github.com/apademide)! - - Add an `owner` field to pending log entries, naming the issue, backlog entry or task they belong to: `pending add` requires `--owner`, earlier entries stay valid without one
  - Filter `pending list` by `--owner`, and `pending search` by `owner:<value>`
  - Drop `tap` and `merge` from the pending commands, and hint `close` instead of `merge` on a similar pending entry

- [`720ad51`](https://github.com/AUAUST/lib-js-engrenage/commit/720ad5196d650921560060243f1b15fbd82261a7) Thanks [@apademide](https://github.com/apademide)! - - Hold each issue's facts and decisions in its **Facts** and **Decisions** sections, each fact with its source and each decision with its premise
  - Record facts on backlog entries and discarded solutions, and keep premises and sources when meeting word caps
  - Write no harness memory: record the conflict or gap it would patch as a backlog entry or an instruction change
  - Judge architecture against the Compass and facts first, and decisions only while their premises hold
  - Let the walk's consultant revise a cheap decision a finding defeats, and set aside only the work resting on a costly one
  - Keep a walk record in `.ai/handoffs/` for the user's end-of-walk review, which no agent deletes

- [`fb819c5`](https://github.com/AUAUST/lib-js-engrenage/commit/fb819c51568cc69faabf283b79d0598c790fa79a) Thanks [@apademide](https://github.com/apademide)! - - Settle a missing premise before work starts, by dispatch mode: the main session asks, a dispatcher settles it before dispatching, a dispatched agent infers it and marks it inferred or stops when it would shift its whole work
  - Name the user as a decision's basis only when the user asked for it or approved it as the only premise found, and as the source of the facts they supply

- [`27af7f8`](https://github.com/AUAUST/lib-js-engrenage/commit/27af7f8d37d4154789826d85c7ff084b29f5e903) Thanks [@apademide](https://github.com/apademide)! - - Weigh every record and statement by its basis: facts and instructions bind within their scope, decisions while their premise holds, chat statements only when framed as binding
  - Rank the Compass, then the task's goals and constraints, above project and shared instructions, letting a task override a project rule only where the user stated the conflict
  - Verify the premises work stands on and state a suspected misreading before building on it
  - Weigh choices by cost of reversal and reach, and mark provisional choices for their dependents
  - Size every dispatch brief to one agent's worth and state that every brief needs a thoroughness level

- [`7551aea`](https://github.com/AUAUST/lib-js-engrenage/commit/7551aeabd6f299b31107ca2c5a6403f4cbaf11d4) Thanks [@apademide](https://github.com/apademide)! - - Route walked leaves to the agent `walk check` names
  - Describe the two `problem` shapes and **Leads** in the issue-drafts rule

- [`7551aea`](https://github.com/AUAUST/lib-js-engrenage/commit/7551aeabd6f299b31107ca2c5a6403f4cbaf11d4) Thanks [@apademide](https://github.com/apademide)! - - Add an optional **Leads** section to Problems, exclusive with **Steps**, with **Tests** required only alongside **Steps**
  - Deny a worker a Problem without **Steps** and a debugger one with them
  - Name each ready issue's agent in `planning walk check`
  - Write both **Steps** and **Leads** with guiding comments in a fresh Problem draft, which `check` ignores

- [`70430f2`](https://github.com/AUAUST/lib-js-engrenage/commit/70430f20a6bb333278086edf48611e4d2c0948bb) Thanks [@apademide](https://github.com/apademide)! - - Add the `program` role: a scripts program's `program.ts` default-exports it, its `executable.ts` imports that file and launches it
  - Find scripts by the files of the scripts environment's `program` and `executable` roles
  - Make the `executable` option of `directorySource` optional, mounting only directories holding its `entry` without it

- [`8740eb3`](https://github.com/AUAUST/lib-js-engrenage/commit/8740eb34867d3f70389b77c308927ff606078860) Thanks [@apademide](https://github.com/apademide)! - - Add the `agents.compass` option, stating what the project does
  - Add the `compass` section rendering it into `AGENTS.md`, which init adds by default
  - Report on sync a project whose agents lack a Compass

- [`5ebbdf8`](https://github.com/AUAUST/lib-js-engrenage/commit/5ebbdf8403136000f4c471f60357687055156b1f) Thanks [@apademide](https://github.com/apademide)! - - Omit the project map's Test files section when no namespace declares test variants

- [`fdde74c`](https://github.com/AUAUST/lib-js-engrenage/commit/fdde74c2a182eb91bc9a54030282fad1b1d59ba3) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage run <script>`, running a program a directory of the scripts environment holds
  - Run a project script as `engrenage <script>` when no engrenage command has its name, and list the scripts in `engrenage --help`
  - Add the `programs` layout, the scripts environment's default: each top-level directory's `program.ts` default-exports a program, its optional `executable.ts` imports it and hands it to `launch`; a directory without one is a domain the programs share
  - Keep listing every other command in `--help` and usage errors when a command mount fails to load, reporting its error beside them

- [`6321326`](https://github.com/AUAUST/lib-js-engrenage/commit/6321326be435dc06887d5d02af24e2c253776ce2) Thanks [@apademide](https://github.com/apademide)! - - Document the root `@auaust/engrenage/constants` exports and the project and workflow exports lint reported undocumented, and shorten their docs over budget

- [`46fcfe2`](https://github.com/AUAUST/lib-js-engrenage/commit/46fcfe2d2af58fb3da0d690df8655bb7a297d8d4) Thanks [@apademide](https://github.com/apademide)! - - Add the `@provisional` doc tag, marking a choice in trial with what it probes and what decides it

- [`2e02a18`](https://github.com/AUAUST/lib-js-engrenage/commit/2e02a185c548d14b88be1a2542fb3c46f41ceea3) Thanks [@apademide](https://github.com/apademide)! - - Settle implementation choices that keep behavior, contracts and architecture, asking the user only about the rest, each question stating its origin, stakes and the basis of its recommendation
  - Continue the task in progress after answering a question
  - Stop workers when no placement holds their code without architectural debt

- [`652dc5e`](https://github.com/AUAUST/lib-js-engrenage/commit/652dc5e616de4464b381f709f65c45b4b9c9f134) Thanks [@apademide](https://github.com/apademide)! - - Add a repeatable `--keywords` option to record `add` commands, widening the similar-entry hints without writing the keywords to the entry

- [`c4d6633`](https://github.com/AUAUST/lib-js-engrenage/commit/c4d6633953f69c2e9f6e96b52673ac9497c2b26f) Thanks [@apademide](https://github.com/apademide)! - - Chain invocations of any record commands in one metalbrain call, separated by `--next`

- [`850420c`](https://github.com/AUAUST/lib-js-engrenage/commit/850420ca4169389933a9bb50caf92e581d209a12) Thanks [@apademide](https://github.com/apademide)! - - Add `metalbrain friction|discarded|pending|missing update`, replacing fields of a log entry
  - Add `metalbrain backlog relocate <old> <new>`, rewriting the backlog sites naming a moved file or directory
  - Take several IDs in the `show` and `close` commands of every record kind, closing nothing and naming every unknown ID when one is unknown

- [`2572f1e`](https://github.com/AUAUST/lib-js-engrenage/commit/2572f1e6933a787a32209cb13fcc118ba97ae5e2) Thanks [@apademide](https://github.com/apademide)! - - Print `metalbrain show`, `backlog show` and each log's `show` as the search's thin tree, each entry headed by its ID and title with its other fields under it
  - Print `backlog list`, each log's `list` and kind-scoped `search` as the same tree of kinds and categories

- [`456ee2c`](https://github.com/AUAUST/lib-js-engrenage/commit/456ee2c252ca4d60ee2897471b943563e151e559) Thanks [@apademide](https://github.com/apademide)! - - Add a `facts` field to backlog entries and discarded solutions, set by repeating `--facts` on `add` and `update`, each fact one line of at most 25 words outside the entry's word cap
  - Accept `facts` in `backlog update --unset`
  - Print facts in `show` and leave them out of `list` lines

- [`c2b1f39`](https://github.com/AUAUST/lib-js-engrenage/commit/c2b1f39b4304728124e6609ce75b6bd2e7230086) Thanks [@apademide](https://github.com/apademide)! - - Shorten the help of the `metalbrain` record commands, `search` and the top-level program to what callers cannot infer

- [`8bc7af9`](https://github.com/AUAUST/lib-js-engrenage/commit/8bc7af9544993ddae074ae1d8c8fbf0888800992) Thanks [@apademide](https://github.com/apademide)! - - Accept comma-separated IDs in metalbrain `show`, `close` and `tap` commands
  - Reject a metalbrain ID or reference list left empty once split as a missing argument

- [`c1e1d9c`](https://github.com/AUAUST/lib-js-engrenage/commit/c1e1d9c4ed601b6233fd1737719fe2ea3e252754) Thanks [@apademide](https://github.com/apademide)! - - Have agents record a missing capability for each piece of generic logic they write or work around lacking
  - Teach agents one command pattern for every record kind: `add`, `update`, `tap`, `merge`, `search`, `list`, `stats`, `show` and `close`
  - Have agents tap a known entry instead of adding one, and act on the backlog entries the commit gate lists as related
  - Count every agent log among the records git commits with the next task, and curate missing capabilities like friction

- [`16e0ec4`](https://github.com/AUAUST/lib-js-engrenage/commit/16e0ec4107a989fe1cc63b87a1f9a5bb68fdb7e3) Thanks [@apademide](https://github.com/apademide)! - - Paint `metalbrain search` results across kinds as a tree of kinds, then categories, each entry line without its kind or category
  - Paint the commit-msg gate's related backlog entries as the same tree

- [`3833e58`](https://github.com/AUAUST/lib-js-engrenage/commit/3833e583b3e24369543988b2ad97b792647d8e25) Thanks [@apademide](https://github.com/apademide)! - - Accept a record site as `<path>` as well as `<path>:<line>`

- [`4b4bce7`](https://github.com/AUAUST/lib-js-engrenage/commit/4b4bce772c7377d8759082301f02b07907f30ee6) Thanks [@apademide](https://github.com/apademide)! - - Never commit agent records alone: leave them for the next commit, unless a handoff is sent
  - Stash pending agent records around the cherry-picks of agent work instead of committing them first

- [`58f7b5a`](https://github.com/AUAUST/lib-js-engrenage/commit/58f7b5ab84b68cf4e44290bef1138edcb0bf6d0f) Thanks [@apademide](https://github.com/apademide)! - - Add an opt-in `reference` environment for the documentation of outside platforms, walked with one domain per platform

- [`ee6fb39`](https://github.com/AUAUST/lib-js-engrenage/commit/ee6fb3903892ac69b35cd979d09a9b2be2bf8867) Thanks [@apademide](https://github.com/apademide)! - - Have agents write outside-platform documentation in the `reference` environment where a project enables it, instead of filing it as issues
  - Limit the agent ban on READMEs and `docs/` to documentation of the project's own code

- [`2414177`](https://github.com/AUAUST/lib-js-engrenage/commit/2414177dd027c2db51a47e677c04e0145eba30b2) Thanks [@apademide](https://github.com/apademide)! - - Have dispatchers brief a report path for every dispatch and resume whose report they expect to exceed three lines

- [`c0dbefc`](https://github.com/AUAUST/lib-js-engrenage/commit/c0dbefc44b3ab45641e7684c648c6271343e38ec) Thanks [@apademide](https://github.com/apademide)! - - Move the request analysis steps out of `AGENTS.md` into a shared `request-analysis.md` the main session and the planning, shape, analysis, debugging and instruction-writing skills load
  - Drop the import-alias placement rule lint already enforces from `AGENTS.md`

- [`730a692`](https://github.com/AUAUST/lib-js-engrenage/commit/730a692b29277bcb92e19d7f90a81802c68f12dd) Thanks [@apademide](https://github.com/apademide)! - - Take a role's `file` and `companions` as globs with `<domain>`, `<Domain>`, `<name>` and `<Name>` placeholders instead of described resolver functions
  - Take `structure.effects.modules` as a record only, no longer a function
  - Take only rule entries in a role's `rules`, and role rules through the `roleRules` option of `defineEslintConfig`, by role name
  - Remove the `RoleFileResolver`, `RoleCompanionResolver`, `RoleModule`, `EffectModuleResolver` and `RoleRuleModule` types, and the `tool` field of role rules
  - Export `RoleRuleLoader` from `@auaust/engrenage/eslint` instead of `@auaust/engrenage/extensions`

- [`341c146`](https://github.com/AUAUST/lib-js-engrenage/commit/341c14635e51a3e2ce7cb6acc92b6425211101b0) Thanks [@apademide](https://github.com/apademide)! - - Add `languages` to `roles` contributions: a role preset is a default of a top-level namespace only when an environment placed on it selects one of them
  - Default the built-in role presets only in namespaces whose environments select `typescript`

- [`02a2a12`](https://github.com/AUAUST/lib-js-engrenage/commit/02a2a122e068935643c39cc490538a5e85679ddc) Thanks [@apademide](https://github.com/apademide)! - - Add a fourth `modules` argument to `defineRoleRule` rules, resolving module paths and import specifiers to their entity, role and domain included
  - Export the `ModuleResolver` and `ImportEdge` types from `@auaust/engrenage/eslint`

- [`c9a1be5`](https://github.com/AUAUST/lib-js-engrenage/commit/c9a1be504628493841f44ee9d2a0f9563288a183) Thanks [@apademide](https://github.com/apademide)! - - Accept a `debt` statement in role contracts, `workspaces.globs` entries and `.workspace.json`
  - Show each role's and workspace's `debt` beside its purpose in the project maps

- [`92bd60c`](https://github.com/AUAUST/lib-js-engrenage/commit/92bd60c2f8844737bdaf627031cce1910044328f) Thanks [@apademide](https://github.com/apademide)! - - Add the `--timings` run option, printing how long each phase of a run took, with the measures commands record, at any verbosity but `--silent`; `--debug` prints them too
  - List the stages and steps of `engrenage gate --timings` in the run's timings, nested under the gate

- [`d26ae43`](https://github.com/AUAUST/lib-js-engrenage/commit/d26ae43f6491f328cbc5541ef85f3baf436bf409) Thanks [@apademide](https://github.com/apademide)! - - Resolve `#…` imports in lint and the import cycle check from the alias table of the importer's workspace, and its package name as the importer's own
  - Add the `aliases.scopes` config key, holding each scope's alias table relative to that scope

- [`3671b1f`](https://github.com/AUAUST/lib-js-engrenage/commit/3671b1fc676b6a7396af86fdb520b3416bef17a9) Thanks [@apademide](https://github.com/apademide)! - - Add `scope: "scoped"` to file resources, locating them in each workspace whose extensions own them, at paths under the workspace's directory
  - Locate Shopify theme Vite assets and static directories in each workspace

- [`e3230b7`](https://github.com/AUAUST/lib-js-engrenage/commit/e3230b7abfc0ef7c0cb417846c6da31ddbf6abc9) Thanks [@apademide](https://github.com/apademide)! - - Resolve namespace kinds and environment presets per scope, from the extensions active in it
  - Keep the root's environment presets available to workspaces inheriting its registrations
  - Accept `namespaceKinds` overrides naming a kind any registered extension contributes, active or not

- [`3687c90`](https://github.com/AUAUST/lib-js-engrenage/commit/3687c90252ef9cc68f01cb1f275373278fa45294) Thanks [@apademide](https://github.com/apademide)! - - Report workspaces inside a root environment, named after one or nested in another workspace in `engrenage batiment map --check`

- [`dc12900`](https://github.com/AUAUST/lib-js-engrenage/commit/dc129001ad9192849a098af6db1ba6aa6a210733) Thanks [@apademide](https://github.com/apademide)! - - Review shaped work against its brief and its issue's outcome sections, adding missed `@debt` markers once the work reaches the main checkout
  - Dispatch a split issue's remaining work in the shape skill without naming **Steps**
  - State the backlog entry budget as ~100 words

- [`927349b`](https://github.com/AUAUST/lib-js-engrenage/commit/927349b7556a268e7d40b648b832c0e7389641f1) Thanks [@apademide](https://github.com/apademide)! - - Let shaping settle what its direction decides and keep publishing and dispatching, asking the user only what that direction leaves open
  - Start a plan draft without asking when shaped work grows, with its facts and decisions in **Facts** and **Decisions**
  - Review a walk record in a shaping session, keeping the record in place
  - Hold decisions in analyses while their premises hold, and report a finding against a premise with the decision it supports
  - Name the meaning read in a request, and any reading an analyser doubts

- [`e792bf6`](https://github.com/AUAUST/lib-js-engrenage/commit/e792bf6b41e00f03a9c05f5401c3d9000850f28b) Thanks [@apademide](https://github.com/apademide)! - - Add the `@shared-body` agent directive, inlining a shared file's rendered body into skills, agent bodies and other instruction fragments

- [`2eddc48`](https://github.com/AUAUST/lib-js-engrenage/commit/2eddc48c6df2ec9b9442a20901b98e3ccac210d5) Thanks [@apademide](https://github.com/apademide)! - - Resolve `for` loops over literal words in hook shell checks, so issue views, GitHub writes and hook bypasses inside them are caught

- [`c24a605`](https://github.com/AUAUST/lib-js-engrenage/commit/c24a6058c54ffd18aa1cf3256819a0661c6e27df) Thanks [@apademide](https://github.com/apademide)! - - Ask for POSIX sh commands in the Shell section
  - Drop the Shell rows and `eslint:fix` clause the shell-trap hook enforces
  - Restore the single-paragraph commit body rule
  - Name every worker report opening in the implement skill

- [`fb6ba48`](https://github.com/AUAUST/lib-js-engrenage/commit/fb6ba48266465b69f0abd3aa10380084c5e90fcd) Thanks [@apademide](https://github.com/apademide)! - - Stop refusing Claude Bash commands that pass an unquoted glob

- [`1e7dfc8`](https://github.com/AUAUST/lib-js-engrenage/commit/1e7dfc8fe46e26e452d189e45e573c18717841d2) Thanks [@apademide](https://github.com/apademide)! - - Refuse Claude Bash commands passing an unquoted glob, a word starting with `=`, `sed -i` without `''`, `timeout`, or `pnpm engrenage eslint:fix` without files, with the fix in the message

- [`adaff36`](https://github.com/AUAUST/lib-js-engrenage/commit/adaff36683a63ee356b423256efd7fe99e6e6efe) Thanks [@apademide](https://github.com/apademide)! - - Deny Claude Bash `git` and `gh issue` commands using zsh-only syntax, asking for POSIX sh, instead of letting them through unchecked

- [`74308a2`](https://github.com/AUAUST/lib-js-engrenage/commit/74308a273b3f13477b5e1fa711ca5b0ebab06e8d) Thanks [@apademide](https://github.com/apademide)! - - Add the sealed `shipped` namespace kind, for package files read at runtime and never imported
  - List in the project map's test files table the namespaces the tests namespace may never import

- [`b38df95`](https://github.com/AUAUST/lib-js-engrenage/commit/b38df955c9992a40894640f98154cc6b862bcf92) Thanks [@apademide](https://github.com/apademide)! - - Treat each Shopify extension's `manifest.json` as generated in the `shopify-app` preset

- [`9995f0c`](https://github.com/AUAUST/lib-js-engrenage/commit/9995f0cbdcc2b7ad5b1b58e145f926f411934fab) Thanks [@apademide](https://github.com/apademide)! - - Include each Shopify extension's `shopify.d.ts` in its tsconfig and list it as generated in the `shopify-app` preset

- [`76b6aa6`](https://github.com/AUAUST/lib-js-engrenage/commit/76b6aa6c45c13d2fe6595288e77cf0c4a0623191) Thanks [@apademide](https://github.com/apademide)! - - Register the `shopify-extensions` environment in the `shopify-app` preset, registered in each `extensions/*` workspace on its `src`, writing each extension's `tsconfig.json` with Preact JSX and `@shopify/polaris-types`

- [`12b9b3c`](https://github.com/AUAUST/lib-js-engrenage/commit/12b9b3c2eae4f562c6000bbd8c05598a8de2d343) Thanks [@apademide](https://github.com/apademide)! - - Add `merge <new-id> <kept-id> [--note <text>]` to the backlog, friction, discarded and missing commands
  - List up to three similar entries of its kind, each with its merge command, after `add` prints a new entry's ID, asking to merge into the one recording the same thing
  - Warn in the agents' commit-msg gate about up to three backlog entries related to the message, a staged `@debt` statement or a staged file
  - Add the optional `title` field to `RecordKind`, naming the field a merge's default note reads

- [`7069af5`](https://github.com/AUAUST/lib-js-engrenage/commit/7069af5851993a6c57dbcd5a5f0f646c19b50e78) Thanks [@apademide](https://github.com/apademide)! - - Generate one root entry for a namespace spanning several directories, in its first directory, re-exporting only that directory's public domains
  - Keep a hand-written domain entry on sync when the domain has no `index.ts`

- [`4e29dca`](https://github.com/AUAUST/lib-js-engrenage/commit/4e29dca73827868bbc62c2863bf2426b7ad8f146) Thanks [@apademide](https://github.com/apademide)! - - Steer every agent to the smallest step that meets the current need while keeping the ideal reachable

- [`e6d92fb`](https://github.com/AUAUST/lib-js-engrenage/commit/e6d92fbff01b6a347f59bd4c6b974ab62bcb1ce5) Thanks [@apademide](https://github.com/apademide)! - - Describe spec issue shapes in the issue-drafts rule: **Done when** as the outcome, **Provides**, **Fix** and optional **Tests**, without **Steps** or `Checkpoint:` lines
  - State nested and parallel split coverage in the issue-drafts rule
  - Add a shared Steps migration file the planning and shape skills load to convert issues still holding **Steps**

- [`1d3a2d6`](https://github.com/AUAUST/lib-js-engrenage/commit/1d3a2d63a69701b18d1100167a5e4bb61fbece49) Thanks [@apademide](https://github.com/apademide)! - - Let the worker design placement, helpers, reuse and internal shapes, stopping only when the outcome or a contract it does not own must change, and report the shapes it fixes and discoveries affecting sibling work or the plan
  - Run the worker at `medium` effort for every complexity, dropping the Codex `worker_medium` profile
  - Set a problem's **Fix** exactly when its cause and fix are known
  - Have the worker check an issue with `planning issue check` before implementing it, stopping with the findings when it fails

- [`0544942`](https://github.com/AUAUST/lib-js-engrenage/commit/05449421a6e302b2d6e14283ccbd0dd52d94959a) Thanks [@apademide](https://github.com/apademide)! - - Have the planning skill write spec issues: inner passes write **Done when**, **Tests** cases and **Provides**, and readiness checks the outcome and stated contracts instead of **Steps**
  - Let planners and the consultant split, merge and reorder items freely while the plan's **Goal**, **Done when**, Model sections and **Decisions** stay
  - Have the consultant settle scope stops by organisational or spec change and split items on a budget stop
  - Describe a segment's **Done when** in the issue-drafts rule as what the rest of the plan requires from it
  - Add a Steps sweep mode converting issues still holding **Steps** for the user's review

- [`333f453`](https://github.com/AUAUST/lib-js-engrenage/commit/333f45337bdebbc5c2a7486663a4713915b4d844) Thanks [@apademide](https://github.com/apademide)! - - Review a leaf by one shared set of criteria in the walking, merging and shape skills: **Done when**, stated contracts, **Tests**, siblings, reuse, correctness and the changeset, listing every finding before sorting it as a leaf or plan finding
  - Limit the merger's fixes to mechanical, behaviour-neutral edits inside the leaf's diff, sending plan findings to the consultant and checking a plan's **Done when** at its close
  - Have the walker send a budget-stopped leaf's remaining work to the consultant to split instead of dispatching a successor
  - Drop reshape: the consultant reorders waiting issues around one left set aside
  - Drop `Checkpoint:` lines from walker briefs, reviews and **Housekeeping**
  - Let the integration merger run at its default effort

- [`627ac71`](https://github.com/AUAUST/lib-js-engrenage/commit/627ac71f1b338f131deb6b7fea791a47c6fe3707) Thanks [@apademide](https://github.com/apademide)! - - State the foundation, support and binding concepts in the structure instructions

- [`1620f74`](https://github.com/AUAUST/lib-js-engrenage/commit/1620f74039f9db11e8d19d9fde6566cef8550ea9) Thanks [@apademide](https://github.com/apademide)! - - Report structure findings as diagnostics instead of failing the config load
  - Let a metafile override a structure field or node kind a preset sets
  - Report a namespace metafile under a namespace whose children are domains

- [`f612389`](https://github.com/AUAUST/lib-js-engrenage/commit/f61238954a1351d72f3fab414a0de6b15e3590ed) Thanks [@apademide](https://github.com/apademide)! - - Let a structure path the config input declares as a namespace or a domain override the other kind a preset declares, dropping the preset's entry instead of failing

- [`611110e`](https://github.com/AUAUST/lib-js-engrenage/commit/611110e6993aef108778ea15455eecbd221d4185) Thanks [@apademide](https://github.com/apademide)! - - Rename the extension types `EnvironmentStructure` and `EnvironmentFileNames` to `NamespaceStructure` and `NamespaceFileNames`
  - Rename the `environment` field of `RoleLocation` and `StructureDiagnostic` to `namespace`
  - Rename the `environment` import boundary cause and its lint message ID to `namespace`
  - Name top-level namespaces as namespaces in the generated project map

- [`df26997`](https://github.com/AUAUST/lib-js-engrenage/commit/df2699719412e26d77a434c2716354f21902643f) Thanks [@apademide](https://github.com/apademide)! - - Accept a short lead paragraph, `###` subsections with their own short lead, numbered lists and lists nested in an entry in issue **Facts** and **Decisions**
  - Refuse prose after an entry, a second lead paragraph, an overlong lead and a subsection without entries in issue **Facts** and **Decisions**, each with what to rewrite
  - Allow that structure in the issue-drafts rule, recommending numbered lists so entries can be cited

- [`6331641`](https://github.com/AUAUST/lib-js-engrenage/commit/6331641f369a04a3e9afb1e5281e8f01d72c4a1a) Thanks [@apademide](https://github.com/apademide)! - - Warn generated subagents once their context outgrows their brief's token budget, logging each warning under the agent stats

- [`16479e0`](https://github.com/AUAUST/lib-js-engrenage/commit/16479e03e61ffd07fe2f1b5d6b28552d3a5eef3a) Thanks [@apademide](https://github.com/apademide)! - - Default `agents.subagentCacheTtl` to `5m`

- [`04f2d9f`](https://github.com/AUAUST/lib-js-engrenage/commit/04f2d9f695fec619e567076c1047a9cb214c8b59) Thanks [@apademide](https://github.com/apademide)! - - Accept the suppressions of a file moved without staging in the gate's suppression check

- [`c3ea08b`](https://github.com/AUAUST/lib-js-engrenage/commit/c3ea08b49fc76888cbaf31955d5964f388c8a371) Thanks [@apademide](https://github.com/apademide)! - - Add the `@effect <level>` doc tag and the `@pure`, `@printing`, `@confined`, `@observing` and `@effectful` shorthands, declaring a symbol's invocation level
  - Hold a tagged function's own body to its tag, report a tag above its role's invocation ceiling, and charge invoking a tagged binding its tag, in `auaust/import-effects`
  - Let a `docs.tags` contribution load a function of the config resolving its declarations

- [`3bf46d0`](https://github.com/AUAUST/lib-js-engrenage/commit/3bf46d0bee5e6daa7bb617a76c24aacfeb2992bc) Thanks [@apademide](https://github.com/apademide)! - - Stop the thoroughness hook from approving the tool call it warns about, so Claude Code still asks for permission

- [`2cf0ab6`](https://github.com/AUAUST/lib-js-engrenage/commit/2cf0ab644d2c7db7720e9da8b8ad992682e9d736) Thanks [@apademide](https://github.com/apademide)! - - Document the constants of the tool entries other than ESLint, such as `@auaust/engrenage/git/constants` and `@auaust/engrenage/typescript/constants`, and the options of their config builders

- [`efa68c6`](https://github.com/AUAUST/lib-js-engrenage/commit/efa68c6531a41716cd2854ebbb95a82d45d76bd4) Thanks [@apademide](https://github.com/apademide)! - - Remove the `inherits` option of environment tsconfigs
  - Write the tooling files into their own `tsconfig.tooling.json`, apart from `tsconfig.scripts.json`

- [`da1cb51`](https://github.com/AUAUST/lib-js-engrenage/commit/da1cb518c7bda3836bc3b5381fa1546b34ba8b8a) Thanks [@apademide](https://github.com/apademide)! - - Fix lint boundary checks and the import cycle check missing `.tsx` modules imported through a `#` alias or an extensionless relative path
  - Fix `#` alias fixes and domain surfaces skipping `.tsx` modules

- [`635e0dd`](https://github.com/AUAUST/lib-js-engrenage/commit/635e0dd4177c6f9fb1ea0c3a5bfd57a0ef1f4169) Thanks [@apademide](https://github.com/apademide)! - - Fail `engrenage typecheck` and the gate's typecheck step on type errors a change in another environment causes

- [`1f4c8e5`](https://github.com/AUAUST/lib-js-engrenage/commit/1f4c8e565dd2ff42d780c00c8d6815e3c2a99e64) Thanks [@apademide](https://github.com/apademide)! - - List an inactive extension's commands apart, from `--verbose` only, each with how to activate it, instead of warning on `--help` and on unknown commands
  - Suggest unavailable commands for a close unknown name
  - Add a `check` to `commandMount`, reporting a command unavailable with its reason without loading its declaration

- [`ccb6eff`](https://github.com/AUAUST/lib-js-engrenage/commit/ccb6eff6ec396e0c1381a9aab29489a86aca184c) Thanks [@apademide](https://github.com/apademide)! - - Record agent runs that never fired a stop event in `metalbrain agents stats`

- [`3b6fae6`](https://github.com/AUAUST/lib-js-engrenage/commit/3b6fae64795aefb9dc3135011a37439b0ca7ccd7) Thanks [@apademide](https://github.com/apademide)! - - Fix `defineViteConfig` failing with several `src.dirs`: Vite's `root` falls back to the project root unless a native config layer sets it

- [`f3e04fe`](https://github.com/AUAUST/lib-js-engrenage/commit/f3e04fe8d21c2af900ae20714c71c321025d33d3) Thanks [@apademide](https://github.com/apademide)! - - Load the Vitest config with the native loader whenever Node strips TypeScript types

- [`7d888d5`](https://github.com/AUAUST/lib-js-engrenage/commit/7d888d5aa05deb6fd7223901076ea29c0162d194) Thanks [@apademide](https://github.com/apademide)! - - Print each open task's and problem's Model sections, from its header line and **Provides**, in `planning walk check`
  - Flag each open **Planning** due in `planning walk check` once every issue ordered before it closes

- [`f9f570a`](https://github.com/AUAUST/lib-js-engrenage/commit/f9f570ad8967405093726dda728ef10dfb4dd675) Thanks [@apademide](https://github.com/apademide)! - - Add a `word-budgets` sync check capping each Claude role's words loaded at start in `.engrenage/word-budgets.json`, seeded on first sync and lowered as roles shrink
  - Make the instruction-writing skill delete before adding, keep only rules against a named failure, weigh prose beside checks, and keep every role it touches under its word budget

- [`87328dd`](https://github.com/AUAUST/lib-js-engrenage/commit/87328dd47e0fe5474fe2e2b3d4ebbe89dad8a2ee) Thanks [@apademide](https://github.com/apademide)! - - Have workers commit a checkpoint before spreading a settled step across many files, and callers review and drop their work from the dispatch base without resetting unheld commits
  - Default walks and shape to one agent changing files in flight, running read-only agents and inner planners side by side only when independent and worth their cost
  - Keep instruction changes to the `writer` agent or a consenting main session: other dispatched agents report them instead

- [`d0ed202`](https://github.com/AUAUST/lib-js-engrenage/commit/d0ed20260fb365b5932951d1ce59477acdfdf599) Thanks [@apademide](https://github.com/apademide)! - - Sync each workspace's `#…` alias table into its own `package.json` `imports`

- [`4deda77`](https://github.com/AUAUST/lib-js-engrenage/commit/4deda772171952d56cd2fc56ae8522fd37ade081) Thanks [@apademide](https://github.com/apademide)! - - Fix import sorting of workspace tsconfig path aliases

- [`8d19443`](https://github.com/AUAUST/lib-js-engrenage/commit/8d194438804f8c1549782f943d7033e969af5d6c) Thanks [@apademide](https://github.com/apademide)! - - Build a Vite or tsdown config defined in a workspace with that workspace's config: its own output directory, root directory and build options

- [`36def9c`](https://github.com/AUAUST/lib-js-engrenage/commit/36def9c5667bc27dbd89298380a15c0ebcf76666) Thanks [@apademide](https://github.com/apademide)! - - Give a workspace the JSX settings of the environments its workspace dependencies expose

- [`364cade`](https://github.com/AUAUST/lib-js-engrenage/commit/364cade2f0199d21ce749487626682ab18fb496b) Thanks [@apademide](https://github.com/apademide)! - - Export to workspaces the public modules in extensions an environment's language options add, such as `.tsx` with `typescript({ tsx })`

- [`7751f68`](https://github.com/AUAUST/lib-js-engrenage/commit/7751f6884ff49097fecbc8289de5cee515c52397) Thanks [@apademide](https://github.com/apademide)! - - Rename the structure diagnostic codes `workspace-in-environment` and `workspace-environment-name` to `workspace-in-namespace` and `workspace-namespace-name`

- [`6ea711d`](https://github.com/AUAUST/lib-js-engrenage/commit/6ea711d2b9e9210276742cc2564686eaf0ef0130) Thanks [@apademide](https://github.com/apademide)! - - Sync the `exports` of each unpublished scope a workspace declares as a `workspace:*` dependency, so the workspace imports its public modules by package name

- [`6dad961`](https://github.com/AUAUST/lib-js-engrenage/commit/6dad961616776713c7a24e8286fabff6d2e4657e) Thanks [@apademide](https://github.com/apademide)! - - Declare a workspace's `purpose` on its `workspaces` glob or its `.workspace.json`

- [`0913774`](https://github.com/AUAUST/lib-js-engrenage/commit/0913774a221822edd42af10f9d9487fc57050e3f) Thanks [@apademide](https://github.com/apademide)! - - Refuse a workspace import into another scope by relative path or `#…` alias, by package name without a declared dependency, or onto a subpath the target does not export

- [`cfb1e82`](https://github.com/AUAUST/lib-js-engrenage/commit/cfb1e8200e66f8275d424f076af2c2cad6f7ab0c) Thanks [@apademide](https://github.com/apademide)! - - Walk each workspace's top-level namespaces with its own config, so its aliases and package exports follow its structure and its `aliases` options

- [`23cd0e0`](https://github.com/AUAUST/lib-js-engrenage/commit/23cd0e09cc9391fe41f55f01760ce513e3ff60c5) Thanks [@apademide](https://github.com/apademide)! - - Run workspace tests with the root `defineVitestConfig` options, except `setupFiles`
  - Run workspace tests with the Vite config of the workspace's own `vite.config.ts`, plugins included
  - Stop applying a workspace `vite.config.ts`'s `test` option in root test runs

- [`26d7f38`](https://github.com/AUAUST/lib-js-engrenage/commit/26d7f38ac813a256c0cfffae9d213866676cb388) Thanks [@apademide](https://github.com/apademide)! - - Clear the inherited `paths` in workspace tsconfigs, so a workspace resolves only its own `#…` imports
  - Remove a tsconfig `compilerOptions` entry once it leaves the config, and fail `sync --check` while it remains

- [`3df4182`](https://github.com/AUAUST/lib-js-engrenage/commit/3df41821d35e6685116ea4d3458268b11ea87b58) Thanks [@apademide](https://github.com/apademide)! - - Have writers apply form rules for examples, parentheticals, rationale clauses, framing sentences and hedges, run `metalbrain agents hints` on their change and suggest a review to their dispatcher on a large change or the last of a series
  - Have dispatchers run a fresh read-only writer review of the diff a writer suggests reviewing

- [`fdff8ca`](https://github.com/AUAUST/lib-js-engrenage/commit/fdff8ca919b86db77757ee9b0a4d1e209e569d14) Thanks [@apademide](https://github.com/apademide)! - - Have writers put their review suggestion in their final message and weigh hints only on lines their own change wrote
  - Have dispatchers review a writer's committed range and raise findings needing a behavior decision before briefing a writer to apply them

## 0.17.1

### Patch Changes

- [`5071ad7`](https://github.com/AUAUST/lib-js-engrenage/commit/5071ad7dc39d53f3883c712d39fef95e825bbe70) Thanks [@apademide](https://github.com/apademide)! - - Render issue references in draft titles on publish, localize them on claim and check them like body references

- [`79f7249`](https://github.com/AUAUST/lib-js-engrenage/commit/79f72493a7c13e6f6e7fa2d50d986b2a5ff7fab5) Thanks [@apademide](https://github.com/apademide)! - - Fix the Lefthook gate commands failing merges and commits under pnpm's `verifyDepsBeforeRun` when the operation changes a package version

- [`4f1e430`](https://github.com/AUAUST/lib-js-engrenage/commit/4f1e4307881842a369406d3ab8dc887b1a4f7ef7) Thanks [@apademide](https://github.com/apademide)! - - Adopt imports a pre-0.17 sync generated as plain strings on the first sync without a record, instead of failing on a collision

## 0.17.0

### Minor Changes

- [`a8b5ece`](https://github.com/AUAUST/lib-js-engrenage/commit/a8b5ece05be1701fd8228a1e3e6443220d3763f0) Thanks [@apademide](https://github.com/apademide)! - - Resolve `.tsx`, `.mts` and `.cts` modules through the generated `src` aliases of a bundled `src`
  - Remove generated `src` alias entries from tsconfig `paths`, keeping bundler aliases

- [`2e18dd3`](https://github.com/AUAUST/lib-js-engrenage/commit/2e18dd3101666aaf55ba5cdcfe58aa46a2d21ec4) Thanks [@apademide](https://github.com/apademide)! - - Run agent hooks through the new engrenage-hook bin, one settings entry per event
  - Let agents work when a hook cannot load or run, with a message naming the fix
  - Deprecate engrenage agents claude hook and engrenage agents codex hook: they run no check and ask to sync and restart the session

- [`f4bf0f5`](https://github.com/AUAUST/lib-js-engrenage/commit/f4bf0f5eee342b9446f4e4447777d4ce806e2e80) Thanks [@apademide](https://github.com/apademide)! - - Keep hand-declared `package.json` `imports` and tsconfig `paths` entries on `sync` and `init`
  - Delete generated `imports` and `paths` entries whose alias is gone, bundler aliases included
  - Fail `sync` on a hand-declared entry whose key an alias generates with another target
  - Record generated alias keys in the committed `.engrenage/sync.json`

- [`475cb9a`](https://github.com/AUAUST/lib-js-engrenage/commit/475cb9a04f6d3d7e93a68988e0ca5cedb251f77b) Thanks [@apademide](https://github.com/apademide)! - - Write defined globals into src/env.d.ts and include it in the tsconfig of the tests and of every environment importing src
  - Remove typescript.envFile and the defines option of environments: src/env.d.ts holds the defined globals
  - Include a root global.d.ts in every generated tsconfig

### Patch Changes

- [`90bd886`](https://github.com/AUAUST/lib-js-engrenage/commit/90bd88680cf2683bed3b603f9a273f706c75da9d) Thanks [@apademide](https://github.com/apademide)! - - Ship a material-neutral analysis method as a shared skill file, read by the analysis, debugging, planning and shape skills
  - Widen the analyser to any material, outside texts and tool comparisons included
  - Let a dispatch brief's facts wanted back order a subagent's report

- [`71bbb3b`](https://github.com/AUAUST/lib-js-engrenage/commit/71bbb3be9fbfdd386137e75c273fad55be922ae6) Thanks [@apademide](https://github.com/apademide)! - - Install the analysis skill and its `analyser` agent with the shared backlog

- [`e834058`](https://github.com/AUAUST/lib-js-engrenage/commit/e83405880deb71047ff5f729f9e21eeef66c0518) Thanks [@apademide](https://github.com/apademide)! - - Run the curation skill in the main session, delegating note, log, debt and triage matching to read-only analysers
  - Remove the `curator` agent; sync deletes its generated Claude Code and Codex files

- [`05a32b8`](https://github.com/AUAUST/lib-js-engrenage/commit/05a32b8a57d64b0ca75cc304622997f641eb5340) Thanks [@apademide](https://github.com/apademide)! - - Block issue dispatch only on open Planning or Questions sections of the direct parent, not of higher ancestors

- [`623ce9b`](https://github.com/AUAUST/lib-js-engrenage/commit/623ce9b143535d5374d2d9d16b2d80f1825ce448) Thanks [@apademide](https://github.com/apademide)! - - Fail `planning issue check` on drafts missing required sections, a segment's sub-issues or a single-line header, as `publish` and `planning walk check` reject them
  - Resolve draft references and parents in `planning issue check` against every local draft

- [`8ddd759`](https://github.com/AUAUST/lib-js-engrenage/commit/8ddd759fd6c6fbf90731de18b873ecfba0fd3767) Thanks [@apademide](https://github.com/apademide)! - - Run `eslint:fix` and `eslint:suppress` from the project root, so linting files from a subdirectory prunes only their suppressions
  - Accept `eslint:suppress --prune-suppressions` without adding `--suppress-all`

- [`1ad81a9`](https://github.com/AUAUST/lib-js-engrenage/commit/1ad81a9b7415e5b9127cfab0fa07921284570f7d) Thanks [@apademide](https://github.com/apademide)! - - Fetch the GitHub snapshot in `planning issue` commands when `.engrenage/github.json` is absent

- [`eaa11d4`](https://github.com/AUAUST/lib-js-engrenage/commit/eaa11d4b948a66537364f1c1935380d4e5b7daae) Thanks [@apademide](https://github.com/apademide)! - - Ask agents to log friction from transient failures and tracked defects, and to add missing lines before each final report or turn end

- [`af1e923`](https://github.com/AUAUST/lib-js-engrenage/commit/af1e923f384986aae2aed4c50935d59bf21d3ccd) Thanks [@apademide](https://github.com/apademide)! - - Lead a failing gate's output with the names of the failing steps, then failures, then warnings
  - Report only the violating directories and import cycles under `structure --check` in the gate, not the whole tree

- [`f0d0a19`](https://github.com/AUAUST/lib-js-engrenage/commit/f0d0a19bfb59ae6b4175b9bf527182563663f340) Thanks [@apademide](https://github.com/apademide)! - - Fix engrenage-hook checks loading a dependency's config from inside `node_modules`, or the main checkout's from a worktree

- [`ce53c31`](https://github.com/AUAUST/lib-js-engrenage/commit/ce53c316a8820db3f35db150e23cd05ba7441669) Thanks [@apademide](https://github.com/apademide)! - - Let agents work when engrenage-hook gets an unknown runtime or event, with a message naming the fix

- [`769521b`](https://github.com/AUAUST/lib-js-engrenage/commit/769521b7f0f1f6b0310ab81fefc4a1bcb75da496) Thanks [@apademide](https://github.com/apademide)! - - Run the root's engrenage-hook for Codex sessions started in a workspace

- [`a8a1872`](https://github.com/AUAUST/lib-js-engrenage/commit/a8a18729f6944f410593cb39c723432b6da74df9) Thanks [@apademide](https://github.com/apademide)! - - Remove illustrative case lists from the analysis method, the analysis skill and agent descriptions, and the curation triage brief
  - Bar illustrative examples in instructions, including cases a brief gives as context, and add an example catch to the writer's cold read

- [`7950658`](https://github.com/AUAUST/lib-js-engrenage/commit/7950658f23df72edb3b05e6cfd5e2211770114ca) Thanks [@apademide](https://github.com/apademide)! - - Accept a literal workspace `name` when its glob has no wildcard
  - Add an `assert` option to `declareRecord`, checking the resolved record

- [`2479635`](https://github.com/AUAUST/lib-js-engrenage/commit/2479635f01dd77c95a71e6551e118ed523f6974a) Thanks [@apademide](https://github.com/apademide)! - - Join only overload signatures of the same function in the Prettier layout plugin

- [`84db8dd`](https://github.com/AUAUST/lib-js-engrenage/commit/84db8dd8537f473be53470cc6663e59dae53a318) Thanks [@apademide](https://github.com/apademide)! - - Add `assertResolved` to `declareRecord` to check the resolved record

- [`0d1ea76`](https://github.com/AUAUST/lib-js-engrenage/commit/0d1ea76bd862b540f9963e56817009950fce2cbb) Thanks [@apademide](https://github.com/apademide)! - - Fix the library publish workflow's release step failing when `changeset version` formats the changelog under pnpm's `verifyDepsBeforeRun`

- [`92455e3`](https://github.com/AUAUST/lib-js-engrenage/commit/92455e339ecff1c824a6e3f4dc45b5c2120fb526) Thanks [@apademide](https://github.com/apademide)! - - Retire the instructions rule; sync deletes its installed copy

- [`1fa8b05`](https://github.com/AUAUST/lib-js-engrenage/commit/1fa8b05cb6267091eb83fdf309111c9aa9265ad6) Thanks [@apademide](https://github.com/apademide)! - - Name the unclassified directory as the cause of an unknown path in `auaust/import-specifiers`, instead of suggesting an editor reload

- [`e1b3ced`](https://github.com/AUAUST/lib-js-engrenage/commit/e1b3ced40eb153a6cb4b89a1ec2ff98896ef017d) Thanks [@apademide](https://github.com/apademide)! - - Sync pnpm's `verifyDepsBeforeRun: error` into `pnpm-workspace.yaml`, so every pnpm run fails on a stale install

- [`5d4efdd`](https://github.com/AUAUST/lib-js-engrenage/commit/5d4efdddc20db942669242a9d08d1af72a9c2239) Thanks [@apademide](https://github.com/apademide)! - - Find the workspace root's config from a pnpm workspace package

- [`cf95d41`](https://github.com/AUAUST/lib-js-engrenage/commit/cf95d41e59f8667f5062398fc3159a872d6ddb69) Thanks [@apademide](https://github.com/apademide)! - - Move the instruction-writing rules from the instructions rule into the instruction-writing skill, leaving the rule as a pointer for instruction files only
  - Let the writer take any request about instructions, derive the rule its cases imply and decide where each rule loads, and audit instructions read-only
  - Ask issues and backlog entries about instruction changes for the concern, behavior and cases instead of drafted wording

## 0.16.1

### Patch Changes

- [`d9bd1d1`](https://github.com/AUAUST/lib-js-engrenage/commit/d9bd1d1663c74c1cc488bba63cc7cb9f1dcf25ad) Thanks [@apademide](https://github.com/apademide)! - - Define the user-facing change that needs a changeset as one altering what a published package gives its users
  - Have the shape and walking skills check each reviewed change for its changeset, the shaper adding a missing one and the walker returning it to the agent
  - Let the writer add the changeset its instruction changes need

- [`052eaf0`](https://github.com/AUAUST/lib-js-engrenage/commit/052eaf07d11d09d2584817cbe80a852aad5c836f) Thanks [@apademide](https://github.com/apademide)! - - Hint after sync and init at the default rules of active extensions a project lacks, with the command installing them
  - Name that command in the fragment files check when a missing file is such a rule

- [`4f600ea`](https://github.com/AUAUST/lib-js-engrenage/commit/4f600ea2ec8058f9bcd99c2a32b59d9d4f01a4c1) Thanks [@apademide](https://github.com/apademide)! - - Remove instruction examples that add no meaning to their rule
  - State as rules what the remaining reach and verification examples carried
  - Give shape writers a pool of their own, one at a time by default

- [`b4c4af7`](https://github.com/AUAUST/lib-js-engrenage/commit/b4c4af7e7f6d859db60d085ec4d7ddf63993c2e0) Thanks [@apademide](https://github.com/apademide)! - - Fix `sync` and `sync --check` failing in installed packages on the `package` target

## 0.16.0

### Minor Changes

- [`1773bd9`](https://github.com/AUAUST/lib-js-engrenage/commit/1773bd908f08bbac0785c7aa80f38857a2f3afb1) Thanks [@apademide](https://github.com/apademide)! - - Rename the `issue-implementation` skill to `implement`, migrating installed copies
  - Let the worker implement a GitHub issue, a local issue draft, a caller's brief or a request the user invokes it with
  - Install the `implement` skill without the GitHub planning extension
  - Commit a user-invoked implementation at each coherent state, and leave a dispatched worker's work to its caller outside `Checkpoint:` lines

- [`a195b5e`](https://github.com/AUAUST/lib-js-engrenage/commit/a195b5edaf29fce68e87f822b3ce625e437060fc) Thanks [@apademide](https://github.com/apademide)! - - Ship every agent instruction fragment under `@auaust/engrenage/metalbrain/<kind>/`, replacing `agents/<kind>/` and `extensions/<name>/agents/<kind>/`
  - Rewrite `@reference` markers naming the former locations on sync
  - Warn about each `agents.snippetsDir` snippet still at a former location
  - Gate a shipped fragment on an active extension through its `extension` frontmatter key
  - Read an extension package's fragments from its `./metalbrain/<kind>/*.md` exports

### Patch Changes

- [`bc78935`](https://github.com/AUAUST/lib-js-engrenage/commit/bc789358dc892281c9c0c7f7f544baa343ff498e) Thanks [@apademide](https://github.com/apademide)! - - Let agent skills ship supporting files, reached through a path rendered per runtime

- [`a0bfdf6`](https://github.com/AUAUST/lib-js-engrenage/commit/a0bfdf6ae57e5aed8eac552f35ea17114461a91b) Thanks [@apademide](https://github.com/apademide)! - - Add `agents dispatch <directory> --client <runtime> --agent <name> --brief <file> [--effort <level>]`, running an agent headless in another checkout through the named runtime's client, under that checkout's own instructions, agents, hooks and settings, and printing its session id and final report
  - Add `agents dispatch <directory> --client <runtime> --resume <session> --brief <file>` to resume a dispatched session
  - Gate the stop of a Claude session running a gated agent, as a headless dispatch does, like a gated subagent's stop

- [`f86c699`](https://github.com/AUAUST/lib-js-engrenage/commit/f86c699d5f708ccbd9cdf77aaf39928eaed5e710) Thanks [@apademide](https://github.com/apademide)! - - Have the analyser only report its findings under a read-only brief
  - Lower the analyser's default effort to medium
  - Let skills dispatch the analyser
  - Write chat handoffs inside a Markdown code block

- [`ea15629`](https://github.com/AUAUST/lib-js-engrenage/commit/ea1562917901b904a85ab6c164fd58a47e616365) Thanks [@apademide](https://github.com/apademide)! - - Fix Codex dispatch rows hiding the skill's trigger
  - Fix Codex dispatch brief guidance contradicting the walking skill

- [`1773bd9`](https://github.com/AUAUST/lib-js-engrenage/commit/1773bd908f08bbac0785c7aa80f38857a2f3afb1) Thanks [@apademide](https://github.com/apademide)! - - Check a worker or debugger brief whose first line is `Draft: <absolute path>` against that local draft in the dispatching checkout's `.ai/issues/`, as `planning issue check` checks drafts, and deny it listing the findings
  - Allow a worker brief naming neither an issue nor a draft
  - Deny a worker or debugger brief whose `Issue:` or `Draft:` line is not its first line

- [`5ee878b`](https://github.com/AUAUST/lib-js-engrenage/commit/5ee878b61752fde9aaf67e1ae2e8e434aa717a4a) Thanks [@apademide](https://github.com/apademide)! - - Stop reinstalling extension default rules on every sync
  - Remove an extension's rules when it turns off

- [`17e6a3f`](https://github.com/AUAUST/lib-js-engrenage/commit/17e6a3fd155803d2a513fa86660214a18354ba3a) Thanks [@apademide](https://github.com/apademide)! - - Keep active extensions' skills in the Codex dispatch table after adding agent rules
  - Drop the blank lines a removed extension rule block leaves behind

- [`ae3e03c`](https://github.com/AUAUST/lib-js-engrenage/commit/ae3e03c4671ddbd7d0f370555ab15917c5867794) Thanks [@apademide](https://github.com/apademide)! - - Fix `agents check` and `sync` reporting a synced skill as conflicting when formatting changes its rendered body
  - Format staged changes before the `sync.done` hook runs

- [`62574c0`](https://github.com/AUAUST/lib-js-engrenage/commit/62574c0cda315012a3152705129adc9882c19ba3) Thanks [@apademide](https://github.com/apademide)! - - Fix former instruction references under an extension whose name holds an `agents` segment staying unrelocated

- [`09db095`](https://github.com/AUAUST/lib-js-engrenage/commit/09db0958674512ab426f8359c4b79d7e8d92fa2d) Thanks [@apademide](https://github.com/apademide)! - - Add @extension and @file blocks gating instruction fragment text

- [`10f2c3b`](https://github.com/AUAUST/lib-js-engrenage/commit/10f2c3b7201ec3da466997a582e846a7f82b6fc5) Thanks [@apademide](https://github.com/apademide)! - - Fail sync --check when an installed instruction fragment references a missing project file

- [`2ebae13`](https://github.com/AUAUST/lib-js-engrenage/commit/2ebae136c3fefe0072cb9a522839016cd609734e) Thanks [@apademide](https://github.com/apademide)! - - Read agent runtime skill and agent directories from their runtime contribution
  - Reject a contributed agent filler named after a built-in one

- [`24389d3`](https://github.com/AUAUST/lib-js-engrenage/commit/24389d30f8e058455fc467e4892eec829dca1dc7) Thanks [@apademide](https://github.com/apademide)! - - Fix the issue tree check collapsing a closed issue whose subtree holds the next issue

- [`efbc51f`](https://github.com/AUAUST/lib-js-engrenage/commit/efbc51f9356be5dbf936cbd8f58bfee0b8ed24e4) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage link` to link a registered repository's installed package to its local checkout without changing tracked files, with `--remove`, `--restore` and a listing of each link's state
  - Fail the sync check when an install repoints a linked package away from its checkout
  - Read linked checkouts at `HEAD` in `walk check`, `issue check` and the worker dispatch hook, an explicit `--checkout` winning
  - Run engrenage, and the tools it starts, on a linked checkout's sources instead of its build

- [`07486f9`](https://github.com/AUAUST/lib-js-engrenage/commit/07486f974cfd60b8b611ac61ff09c3832bd45e6b) Thanks [@apademide](https://github.com/apademide)! - - Load issue drafting, walk and planning-sheet instructions only while GitHub planning is active
  - Fall back to the backlog in the issues rule and the debugging, analysis and curation skills without GitHub planning
  - Fall back to the instructions rule when no `writer` agent is installed
  - Install the default rules of active extensions on sync

- [`9d3fc25`](https://github.com/AUAUST/lib-js-engrenage/commit/9d3fc256c98a4c16cb96fcaee48e5cad6f4cf2b6) Thanks [@apademide](https://github.com/apademide)! - - Add the `shape` skill, invoked by the user to shape an unclear idea in the main session while agents investigate it and implement what is settled

- [`8bd9dde`](https://github.com/AUAUST/lib-js-engrenage/commit/8bd9dde1557d88caf561a6e77d04676d4c485f88) Thanks [@apademide](https://github.com/apademide)! - - Ship the `worktree-dispatch.md` and `linked-checkouts.md` shared skill files, holding the lifecycle of dispatched agents and the work in linked checkouts, including linking one
  - Export shared skill files as `@auaust/engrenage/metalbrain/shared/*.md`
  - Have the walking skill reference them instead of stating that lifecycle itself

- [`5296f71`](https://github.com/AUAUST/lib-js-engrenage/commit/5296f718c22dfc045f7be12e62bfd0e469b30eb3) Thanks [@apademide](https://github.com/apademide)! - - Let agent skills reference shared files through `<!-- @shared-file <file>.md -->`, installed beside each skill referencing them
  - Remove shared file copies a skill no longer references

- [`ae0bdc4`](https://github.com/AUAUST/lib-js-engrenage/commit/ae0bdc445aca01ec4cde5f53db145d4d49cbcf23) Thanks [@apademide](https://github.com/apademide)! - - Fix `@skill-file` staying unfilled in a snippet overriding a skill fragment

- [`244ec0a`](https://github.com/AUAUST/lib-js-engrenage/commit/244ec0af354f53b82c3f1f3053cfe12700fe3a9d) Thanks [@apademide](https://github.com/apademide)! - - Sync a skill's supporting files, shipped in a directory named after it, beside its `SKILL.md` for each preferred runtime, and remove those whose source is gone
  - Report missing, drifted or stale supporting files in `agents check`
  - Fail sync on supporting files of a skill declaring an agent
  - Fill `@reference` blocks in every Markdown file of skill directories by default
  - Move the cross-repository walk protocol into `walking/cross-repository.md`, read only when a walk meets a foreign leaf or a linked defect

- [`843d000`](https://github.com/AUAUST/lib-js-engrenage/commit/843d0003387bd0f6740ec876c80af898c341ef3d) Thanks [@apademide](https://github.com/apademide)! - - Add a `build.sourceExports` option adding a `source` export condition that resolves each built entry to its source file, dropped from the published manifest
  - Run the `engrenage` command from its sources when Node runs with `--conditions=source`

- [`9ae757e`](https://github.com/AUAUST/lib-js-engrenage/commit/9ae757e99233fb3b1f134c9cd6f4c590c90739bc) Thanks [@apademide](https://github.com/apademide)! - - Skip the Claude session `Stop` hook without starting pnpm when no agent stops

- [`6af9c79`](https://github.com/AUAUST/lib-js-engrenage/commit/6af9c79f26f1bb61f3ccaa22dd16a7f30cf18624) Thanks [@apademide](https://github.com/apademide)! - - Add `--checkout <repository>=<directory>[@<ref>]` to `planning walk check` and `planning issue check`, counting that checkout's unpushed `Closes` and `Towards` commits for its repository's issues
  - Count the current directory's commits for its own repository's issues, whichever repository is walked
  - List each checkout read, and its ref, at the top of `planning walk check`

- [`e626d3b`](https://github.com/AUAUST/lib-js-engrenage/commit/e626d3b81e1b9c85f1cb2dfe80a3d8a8690ac290) Thanks [@apademide](https://github.com/apademide)! - - Print a closed issue in `planning walk check` as one line, counting its closed sub-issues instead of listing them, and warning of any open one

- [`0086116`](https://github.com/AUAUST/lib-js-engrenage/commit/00861164c4bf2db008af59093cedb62e1b9a88a6) Thanks [@apademide](https://github.com/apademide)! - - Exit `planning walk check` with 0 and print `Next: none, walk finished` once the walked issue is closed, keeping exit 1 for a stuck walk

- [`838ed23`](https://github.com/AUAUST/lib-js-engrenage/commit/838ed23fb628d1daa2c4e2fe3e0ad71eba24f92a) Thanks [@apademide](https://github.com/apademide)! - - Route walked leaves of another registered repository to its linked checkout, reviewed and committed there
  - Stop workers on a defect in a linked repository's code and have debuggers file it there as a `problem` sub-issue

- [`3fb205f`](https://github.com/AUAUST/lib-js-engrenage/commit/3fb205f9390724b74a39ea48dd11a4c3201a1d5b) Thanks [@apademide](https://github.com/apademide)! - - List only the agents the walker dispatches in the walking skill's agent limits

## 0.15.0

### Minor Changes

- [`e651b40`](https://github.com/AUAUST/lib-js-engrenage/commit/e651b40ab6a4d6331f42b4cb622174987a69b88d) Thanks [@apademide](https://github.com/apademide)! - - Rank the `adapters` role preset `effectful`, so projects drop their `adapters({ effects: … })` override
  - Report runtime imports of unranked roles from adapters

- [`cb0da4c`](https://github.com/AUAUST/lib-js-engrenage/commit/cb0da4c217e2bfafa13334381b44d6c864c5f848) Thanks [@apademide](https://github.com/apademide)! - - Add an `autonomous` walk mode: the consultant settles questions with a sensible default and the walker sets aside what it cannot settle, without asking the user
  - Let the integration merger review each leaf against its issue, so the walker reads no diff when a merger runs
  - Return a leaf's merger findings and review gaps in one resume, and keep walked agents' reports to one line per item
  - Add `walk check --depth <n|all>`, holding nested plans past that depth out of the ready set, and a walk depth mode
  - Default the walk pool to 3 leaves, also set by `K = <n>`
  - Reshape the tree around an issue nobody can settle, through a fresh consultant moving independent issues ahead of it

- [`aaec29b`](https://github.com/AUAUST/lib-js-engrenage/commit/aaec29bf00b31e40e2d0ee6ea5522ef742264a8e) Thanks [@apademide](https://github.com/apademide)! - - Merge the `agent-friction`, `debt-markers` and `discarded-solutions` rules into `agent-records`; sync migrates existing rule files
  - Support `formerly` on agent rules, so sync renames and merges a project's former rule files
  - Load the `project-map` rule only for files of the mapped environments
  - Move the instruction-writing rules and the word budgets out of `AGENTS.md` into the path-scoped `instructions` and `budgets` rules
  - Condense the Precedence, Decision protocol, Analysis and Implementation sections

- [`d041a67`](https://github.com/AUAUST/lib-js-engrenage/commit/d041a6720e069d7b750a3c2f8b2b6288c33bafc6) Thanks [@apademide](https://github.com/apademide)! - - Replace the `scratchpad`, `debt-harvesting` and `backlog-handling` skills and their `scratcher`, `banker` and `backlogger` agents with one `curation` skill and its gated `curator` agent, which also harvests code clones and friction and reconciles the backlog with open issues
  - Drop the debt backlog `.ai/debt.md` and the `budgets.debtEntry` config key: debt entries go to the backlog category owning the code
  - Allow any gated agent role in Codex profiles

- [`30bcc4d`](https://github.com/AUAUST/lib-js-engrenage/commit/30bcc4de53ac47b05b9f2d2ffba8f6ee72bacdd0) Thanks [@apademide](https://github.com/apademide)! - **Breaking:** primitive-kit support is removed. The `prefer-primitive-kit.md` agent rule leaves consumers' synced rules, `prefer-toolkit.md` no longer mentions primitive-kit, and the `noPrimitiveKitRoot` ESLint convention is gone: remove it from `performance` options.

- [`f472e27`](https://github.com/AUAUST/lib-js-engrenage/commit/f472e27c175a38a6d96a4175f7e723a3424aaa53) Thanks [@apademide](https://github.com/apademide)! - - Require a reporter in the context of sections resolving list options
  - Report config warnings through the config's reporter instead of the console
  - Warn about a missing engrenage config on each read without a config file

- [`57760a4`](https://github.com/AUAUST/lib-js-engrenage/commit/57760a4a21baf3fbbcf1f002087e6f5886c2e342) Thanks [@apademide](https://github.com/apademide)! - - Give each environment default roles, refined by the project's traits
  - Extend the default roles with a config `roles` list, a listed role replacing the default of its name
  - Add `omitRoles` to drop a default role of an environment
  - Stop writing role lists in the config `init` creates

- [`e7318fb`](https://github.com/AUAUST/lib-js-engrenage/commit/e7318fb9025212e3f6f08d7faa17fbf3fd560178) Thanks [@apademide](https://github.com/apademide)! - - Report JSDoc blocks that state a thrown error in prose without a `@throws` tag

- [`7204d14`](https://github.com/AUAUST/lib-js-engrenage/commit/7204d14f959f1d970a1737a12be93bcc699fefe6) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage gate --all`, checking the whole project without fixing anything
  - Write `engrenage gate --all` as the `ci:check` script on init; replace a hand-written `ci:check` with it, since init never overwrites an existing script
  - Let extensions give a gate step a `check` run by `gate --all`

- [`b0be187`](https://github.com/AUAUST/lib-js-engrenage/commit/b0be1877ed96822dc52db8b20bea0f06a629e0c2) Thanks [@apademide](https://github.com/apademide)! - - Rename `github.protocol` to `github.contract`
  - Rename `issueProtocolSchema` to `contractNamesSchema` and the `IssueProtocol` type to `ContractNames`

- [`74fac84`](https://github.com/AUAUST/lib-js-engrenage/commit/74fac844d702237b2b1a6eb8da52290c0579848e) Thanks [@apademide](https://github.com/apademide)! - - Deny agents' `gh issue create` in favor of planning drafts, which set the issue type and fields

- [`690017e`](https://github.com/AUAUST/lib-js-engrenage/commit/690017ef9461dcbda2fb74577f1bcfc7d71057f8) Thanks [@apademide](https://github.com/apademide)! - - Add the `github.planning` option, on by default when `repository` in package.json names a GitHub repository
  - Add `when: { config }` extension activation by a config key resolving to `true`
  - Drop the GitHub snapshot, the planning sheet and the `planning`, `walking`, `issue-implementation` and `merging` skills from projects without GitHub planning

- [`9a1d5d9`](https://github.com/AUAUST/lib-js-engrenage/commit/9a1d5d903747e24b4183a2167e99ed04427d0521) Thanks [@apademide](https://github.com/apademide)! - - Fill `.gitignore` and `.prettierignore` blocks through `engrenage sync blocks`, which replaces the `gitignore` and `prettierignore` targets
  - Remove `syncGitignoreFile` and `syncPrettierignoreFile` exports

- [`85a1e37`](https://github.com/AUAUST/lib-js-engrenage/commit/85a1e3757a41bde7319a7f66887d3ebf51f7036d) Thanks [@apademide](https://github.com/apademide)! - - Remove `./config/constants`, `./jscpd/constants`, `./lefthook/constants` and `./shopify/constants`, with no replacement: their values stay internal

- [`7391443`](https://github.com/AUAUST/lib-js-engrenage/commit/739144363fcc4ca3aa7beab2e7b1eefa9d35a52c) Thanks [@apademide](https://github.com/apademide)! - - Move the ready-made Prettier config to `@auaust/engrenage/prettier/config`; `@auaust/engrenage/prettier` no longer has a default export
  - Point a `package.json` `prettier` key set to `@auaust/engrenage/prettier` to the new subpath on sync

- [`60f5951`](https://github.com/AUAUST/lib-js-engrenage/commit/60f5951bd3c9b80ac5830079d748cdba37cf2ede) Thanks [@apademide](https://github.com/apademide)! - Roles take `surface`: `barrel` reaches their modules through the domain index, `modules` lets other domains import them directly. Unset, a directory role without `file` or `index` defaults to `modules` in projects without the `published` trait, whose index files no longer list it.

- [`5be8cb0`](https://github.com/AUAUST/lib-js-engrenage/commit/5be8cb008951834b279f8354d730f932c299686e) Thanks [@apademide](https://github.com/apademide)! - - Add `.at(root)` to every `define…Config` definer, loading the config of the project holding `root`, a directory or a file URL
  - Root generated ESLint, tsdown, Vite and Vitest configs at their own file
  - Migrate existing config files by hand: `defineEslintConfig(…)` → `defineEslintConfig.at(import.meta.url)(…)`

- [`7417d73`](https://github.com/AUAUST/lib-js-engrenage/commit/7417d7302342eebf8f6b3951cd45d3c965b6334d) Thanks [@apademide](https://github.com/apademide)! - - Fail `engrenage structure --check` on namespace and domain declarations the walk never reaches

- [`a027526`](https://github.com/AUAUST/lib-js-engrenage/commit/a02752613e946e3a98404f75247cbd4832dd78b8) Thanks [@apademide](https://github.com/apademide)! - - Let extensions declare block directives (`owns.directives`) and line markers (`owns.markers`), filled by the new `blocks` sync target, which replaces `barrel-blocks`
  - Fail `sync` on an unknown `@` marker in a file a directive scans, naming the file and line
  - Add a `fill` sync stage between `write` and `check`

- [`51e6645`](https://github.com/AUAUST/lib-js-engrenage/commit/51e6645f5e566835a9cbe8afbdf18da59ecd65d2) Thanks [@apademide](https://github.com/apademide)! - - Forbid tests of dist from importing environments that consume source

- [`89c9866`](https://github.com/AUAUST/lib-js-engrenage/commit/89c98660945ed31a884ae2646914cc1605519891) Thanks [@apademide](https://github.com/apademide)! - - Require tsdown `^0.23.5`: older releases lose eager declaration loading

- [`d75cbcf`](https://github.com/AUAUST/lib-js-engrenage/commit/d75cbcfd68e03c2de5f98b5b25b8793b24d43328) Thanks [@apademide](https://github.com/apademide)! - - Default Vitest `isolate` to `true`
  - Replace Vitest `guardOutDir` by `plugins`, switching each built-in plugin by name
  - Add Vitest `setupFiles` to the discovered setup files
  - Keep collecting Vitest's default test extensions in libraries

### Patch Changes

- [`d077473`](https://github.com/AUAUST/lib-js-engrenage/commit/d077473c8ddfb3d7491c33cb49a17f46ae2a9547) Thanks [@apademide](https://github.com/apademide)! - - Remove the tsconfig files of environments without files on sync
  - Include `env.d.ts` in tsconfigs only when it exists

- [`d55941f`](https://github.com/AUAUST/lib-js-engrenage/commit/d55941fb9bf90081b839fd2e7a3827b4ba19338a) Thanks [@apademide](https://github.com/apademide)! - - Add an `@agent-limits` filler rendering each agent's efforts and freshness from skill frontmatter

- [`e146002`](https://github.com/AUAUST/lib-js-engrenage/commit/e146002df57c665c6c168064db5e73fd9769be7c) Thanks [@apademide](https://github.com/apademide)! - - Commit settled work by default in the `git` rule, leaving it uncommitted only while a question on it is pending
  - Write the `git` commit rules, the Shell section and the Verification section as tables
  - Leave JSDoc requirements to the `documented` lint rule, and drop the code-comment word budget
  - Ask for the project maps when designing as well as editing
  - Load the `instructions` rule for backlog entries and Codex files too

- [`4e53a63`](https://github.com/AUAUST/lib-js-engrenage/commit/4e53a630f373168dc83dc6168a625f897d911255) Thanks [@apademide](https://github.com/apademide)! - - Add the Environment and Shell agent sections, with the commands agents run and the shell traits they hit
  - Write engrenage commands as `pnpm engrenage <command>` in agent instructions
  - Add the two sections to an existing `AGENTS.md` with `@reference` markers for `agents/sections/environment.md` and `agents/sections/shell.md`

- [`b366aec`](https://github.com/AUAUST/lib-js-engrenage/commit/b366aec838b0039515dc5b1c036ac7f05ed4bc58) Thanks [@apademide](https://github.com/apademide)! - - Run the `analysis` skill and the analyser agent only when the user asks for them

- [`58876fe`](https://github.com/AUAUST/lib-js-engrenage/commit/58876fe6a8d366623494bbda45986e5162a4f9bb) Thanks [@apademide](https://github.com/apademide)! - - Move a leaf the walker sets aside to its own `worker/issue-<n>` or `debugger/issue-<n>` branch, so the walk goes on from a clean tree
  - Let the walker dispatch consultant-ready issues as they appear and count each inner planner resume against the planning pool
  - Let inner, consultant and reshape planners publish without reporting each diff first

- [`6c4dc44`](https://github.com/AUAUST/lib-js-engrenage/commit/6c4dc44bc862de503ad60846afec686511e31a47) Thanks [@apademide](https://github.com/apademide)! - - Load the `changesets` rule in every session, so its rules apply before an agent creates a changeset
  - Let a worker or debugger dispatched without a walker commit its settled work, signalled by a `Walk:` brief line
  - Cap a walker's resumes of a leaf's agent at two per gate failure, gap or finding in every mode
  - Narrow the `analysis` skill's trigger to analysing, assessing, rethinking or reviewing a concern, design or part of the project

- [`5a76b4e`](https://github.com/AUAUST/lib-js-engrenage/commit/5a76b4e3e4ae600d1f35716ad29de4f23548e0cb) Thanks [@apademide](https://github.com/apademide)! - - Point the Writing section to the `instructions` rule before any agent instructions are written
  - Have the `instructions` rule bring instructions written before it was read up to its rules

- [`f4e3c7e`](https://github.com/AUAUST/lib-js-engrenage/commit/f4e3c7e2ba963718c5432181c48f4ac51fb6d55d) Thanks [@apademide](https://github.com/apademide)! - - Write one neutral placeholder line into the initialized `.ai/scratchpad.md` instead of a random joke

- [`5046e10`](https://github.com/AUAUST/lib-js-engrenage/commit/5046e1082a57cbfa523d5bcc18c2802ecee75bc0) Thanks [@apademide](https://github.com/apademide)! - - Define each skill's role by what its agent does, without contrast with other roles
  - Require positive role definitions in the `instructions` rule

- [`9e34844`](https://github.com/AUAUST/lib-js-engrenage/commit/9e34844be22c3f7a78115500fb1b61e07a1c4843) Thanks [@apademide](https://github.com/apademide)! - - Sync deletes the generated skill directories, agent files and Codex profiles of skills engrenage no longer ships, and merges those of renamed skills into the skill replacing them, creating its agent; skills and agents without an engrenage reference stay untouched
  - Flushing staged changes deletes the directories its removals leave empty

- [`5a7a361`](https://github.com/AUAUST/lib-js-engrenage/commit/5a7a361ae7465ae96e5afad721fa5002c4d7ab12) Thanks [@apademide](https://github.com/apademide)! - - Let curators, analysers and planners write agent records, and have an agent whose brief forbids a record's file report the record instead
  - Keep the staging of agent logs out of commit messages and reports without silencing their recurring subjects
  - Let the writer description match the subagent fallback for instruction changes
  - Let a skill, not only the user, trigger the worker, debugger and merger skills
  - Check the repository location on any later request naming another repository, and have a subagent stop and report a mismatch
  - Name the worktree gate command in the delivery check
  - Move the `@reference` block, AGENTS.md placement and "Enforced by tooling" rules to the `instructions` rule, and put deleting enforced prose under instruction consent
  - State the `@debt` marker position in the agent records rule
  - Record a violation noticed elsewhere as a debt marker at its site, or a backlog entry when it has none
  - Point the decision protocol to the project structure for structural contracts
  - Have debuggers and analysers running as subagents publish drafts and report their diffs in the final report
  - Have debuggers write an uncontained fix into a `problem` issue

- [`6f971d3`](https://github.com/AUAUST/lib-js-engrenage/commit/6f971d398b45981e2c970c5a54902b32898a5ce0) Thanks [@apademide](https://github.com/apademide)! - - Share subagent report and stop record rules across skills
  - Define a recurring agent-record subject as three or more lines
  - Allow a `sites` bullet in backlog entries
  - Move the worktree checkout step to the Environment section

- [`da80c37`](https://github.com/AUAUST/lib-js-engrenage/commit/da80c37c3b3593000f0fb618441ebcd9fa64d790) Thanks [@apademide](https://github.com/apademide)! - - Write the Implementation and Project structure sections as context-to-action tables, and Precedence as an ordered list with a table for task references and tool configuration
  - Place skills and `@reference` blocks in the precedence order
  - Treat code that needs documentation to be understood as code to simplify
  - Make writing instructions a process: inventory of overlapping rules, enforcement over prose, form by content shape, validation against the previous version
  - Word instruction rules as trigger and behavior instead of one sentence each

- [`959d603`](https://github.com/AUAUST/lib-js-engrenage/commit/959d603f7b3faa5f4a8d8d65bee4b87a69846727) Thanks [@apademide](https://github.com/apademide)! - - Apply the table-or-list boundary to everything agents write, moving it from the `instructions` rule to the Writing section

- [`53d75e0`](https://github.com/AUAUST/lib-js-engrenage/commit/53d75e034e7e417681e00de0f9c49a95d837dfb1) Thanks [@apademide](https://github.com/apademide)! - - Bound each consultant run by the walker's free slots, counting issues left set aside, and return at the first ready issue when no leaf is in flight
  - Send a worker's blocker to a running consultant at once where the client allows it
  - Cap resumes at two for repeated blockers, merger-reported conflicts and the boundary-review debugger, holding its work on a branch
  - Request progress after 3 consecutive wait timeouts with no agent event
  - Suffix a held branch name that already exists

- [`c5eff43`](https://github.com/AUAUST/lib-js-engrenage/commit/c5eff4392c080c4c3c00244493a870bbe202cc45) Thanks [@apademide](https://github.com/apademide)! - - Have workers add the changeset of a user-facing change
  - Have integration mergers close missing changesets, docs lines and decided mechanical actions
  - Have workers stop on mis-scoped issues with split leads, and consultants split them
  - Keep a leaf's worktree when its closing commit fails
  - Cut walker status messages and per-commit lines in autonomous mode
  - Skip the boundary-review debugger when the review finds nothing

- [`40031e0`](https://github.com/AUAUST/lib-js-engrenage/commit/40031e047be8bd0be7ef2c6f147cca29469a6004) Thanks [@apademide](https://github.com/apademide)! - - Sync the backlog index instructions from their template

- [`f190481`](https://github.com/AUAUST/lib-js-engrenage/commit/f190481caeaac8af4530f91325311d73402fba77) Thanks [@apademide](https://github.com/apademide)! - - Fail sync --check on a backlog sites bullet holding anything but file:line items

- [`a3c1cde`](https://github.com/AUAUST/lib-js-engrenage/commit/a3c1cde606b78e5b70faea500dcc8209ce729bd2) Thanks [@apademide](https://github.com/apademide)! - - Explain a command that fails to load a stale generated barrel: name the barrel, the line to fix by hand and the `engrenage sync` to run after
  - Exit 2 when a command cannot load and whether it is an agent hook cannot be told

- [`9c420e7`](https://github.com/AUAUST/lib-js-engrenage/commit/9c420e7fcbaadde8bbdea2a262581cecfd78b6ac) Thanks [@apademide](https://github.com/apademide)! - - Expand brace globs into one line per alternative in generated ignore and attributes blocks
  - Cover nested generated agent rule paths in ignore blocks and stale rule removal

- [`74e4f0e`](https://github.com/AUAUST/lib-js-engrenage/commit/74e4f0ecdc88d0d5f90481ac906bb9c029afb285) Thanks [@apademide](https://github.com/apademide)! - - Embed formatted skill bodies in Codex agent profiles, so formatting a skill fragment keeps `sync --check` passing

- [`276d810`](https://github.com/AUAUST/lib-js-engrenage/commit/276d8102f989c2c441e9eaa4aec600670b9a4d6b) Thanks [@apademide](https://github.com/apademide)! - - Print command results through the run's reporter, so `--verbose` shows the config's progress messages
  - Show every finding of `engrenage agents check` without `--verbose`

- [`572d16b`](https://github.com/AUAUST/lib-js-engrenage/commit/572d16b3a34a9577d35e188b4119e1ede6ef1cb7) Thanks [@apademide](https://github.com/apademide)! - - Accept block marker lines ending in CRLF
  - Fill directive blocks of files inside dot directories
  - Fail when a `roles` contribution is named after another role than its preset creates

- [`912555f`](https://github.com/AUAUST/lib-js-engrenage/commit/912555f17b17b47e887863915cd3b6adcc2dc115) Thanks [@apademide](https://github.com/apademide)! - - Fail draft checks and publishing on a missing specializing field, Complexity or label

- [`595d9e6`](https://github.com/AUAUST/lib-js-engrenage/commit/595d9e674c9434b584fa5551907fba52dd15c251) Thanks [@apademide](https://github.com/apademide)! - - Point drafting commands to a backlog entry when no GitHub repository applies

- [`ac041a9`](https://github.com/AUAUST/lib-js-engrenage/commit/ac041a9737da4f840d31a2953ab67838401159a0) Thanks [@apademide](https://github.com/apademide)! - - Deactivate environments whose directories hold only files Git ignores
  - Deactivate the tooling environment when Git ignores each root file it matches

- [`e399602`](https://github.com/AUAUST/lib-js-engrenage/commit/e399602d849d379d86b6d1aa793304faae6ad7fa) Thanks [@apademide](https://github.com/apademide)! - - Keep a catch's only return and return await inside try in ESLint autofix

- [`fc3bc04`](https://github.com/AUAUST/lib-js-engrenage/commit/fc3bc04e183abdc92437dc89b934d0f31e2d4819) Thanks [@apademide](https://github.com/apademide)! - - Report unused catch bindings once, through unicorn/prefer-optional-catch-binding

- [`28cccea`](https://github.com/AUAUST/lib-js-engrenage/commit/28cccea9c696ea0afa368842c3217d819dd191a1) Thanks [@apademide](https://github.com/apademide)! - - Add `warnings` to `GateResult`, reported whether or not the step passes
  - Report sync warnings under `sync --check` when the files are in sync

- [`d80c9a8`](https://github.com/AUAUST/lib-js-engrenage/commit/d80c9a8cbd2428a47d8d10c9b6fb6041f222f7c1) Thanks [@apademide](https://github.com/apademide)! - - Resolve `gh issue` body files from literal `cd`s earlier in the command
  - Name the body forms the `gh issue` hook reads when it denies a write

- [`cee60c9`](https://github.com/AUAUST/lib-js-engrenage/commit/cee60c9a77147818c9f102d8ad240416c916c999) Thanks [@apademide](https://github.com/apademide)! - - Ignore Git's excludes files in whole-project ESLint

- [`41e9932`](https://github.com/AUAUST/lib-js-engrenage/commit/41e99325c56b2a969f3a005b5b24b7bd7a036147) Thanks [@apademide](https://github.com/apademide)! - - Protect `.ai/handoffs/` as local files by default

- [`4c1739c`](https://github.com/AUAUST/lib-js-engrenage/commit/4c1739c30bda3e2c6a78d3b5a229dce93ae0d0c7) Thanks [@apademide](https://github.com/apademide)! - - Add an `@attributes` block to `.gitattributes`, filled from file resources, and an init step creating it
  - Add the `appendOnly` and `diffed` file resource flags
  - Mark the lockfile and generated agent rules as generated

- [`5740cf7`](https://github.com/AUAUST/lib-js-engrenage/commit/5740cf71b7ff158d28cd189f15db38572bd22a30) Thanks [@apademide](https://github.com/apademide)! - - Add `github.labels` to declare the current repository's labels
  - Add `engrenage github labels sync`, with `--check`, and `engrenage github labels prune`

- [`7c49fce`](https://github.com/AUAUST/lib-js-engrenage/commit/7c49fce0937610dc58c587dfa57d9fc6cac58d70) Thanks [@apademide](https://github.com/apademide)! - - Fail `github fetch` naming what to set when no repository is registered
  - Allow drafts, claims and publishing in another repository without a current repository

- [`7365111`](https://github.com/AUAUST/lib-js-engrenage/commit/736511128318e4638eb2bae7812b5cc27a6ff232) Thanks [@apademide](https://github.com/apademide)! - - Stop suggesting the `lint:check` script on init, a duplicate of `lint`

- [`cd65edd`](https://github.com/AUAUST/lib-js-engrenage/commit/cd65eddab4aeb2c8dbc756e0d2f2553e979d07e4) Thanks [@apademide](https://github.com/apademide)! - - Fail sync --check on instruction table cells over 25 words

- [`05c640f`](https://github.com/AUAUST/lib-js-engrenage/commit/05c640f2e26088b96795596705139efc4a8f387d) Thanks [@apademide](https://github.com/apademide)! - - Add the `instruction-writing` skill and its `writer` agent, which turn a consented behavior change into agent instructions and read them as each target agent would
  - Delegate every consented change to agent instructions to the `writer` agent
  - Move the instruction-writing process from the `instructions` rule into the skill

- [`d3c4aa7`](https://github.com/AUAUST/lib-js-engrenage/commit/d3c4aa76793090eaedbc9db47dd8b83219e6609c) Thanks [@apademide](https://github.com/apademide)! - - Exclude generated barrels from clone detection

- [`6c79c79`](https://github.com/AUAUST/lib-js-engrenage/commit/6c79c7905209fd0347cc57f96d3f02370724779f) Thanks [@apademide](https://github.com/apademide)! - - Quote the message path in generated `commit-msg` commands
  - Drop stale anchors from the gate commands on sync, copying their nodes into the aliases elsewhere

- [`bbab874`](https://github.com/AUAUST/lib-js-engrenage/commit/bbab874cc185880e3933408e2879b64b196b7e92) Thanks [@apademide](https://github.com/apademide)! - - Fix headings inside code fences splitting backlog entries and issue sections
  - Fix `@reference` markers inside code counting as rule references

- [`d4d2756`](https://github.com/AUAUST/lib-js-engrenage/commit/d4d27560c9dd1ce2658a7c51a42e61d6e2ab5734) Thanks [@apademide](https://github.com/apademide)! - - Accept `children` in `.namespace.json`

- [`6dfbd12`](https://github.com/AUAUST/lib-js-engrenage/commit/6dfbd124d009eff71f18a6885fb0d50e19baa7df) Thanks [@apademide](https://github.com/apademide)! - - Load TypeScript configs with Node's type stripping instead of `jiti`
  - Name the file and the type-stripping constraint when a config fails to import

- [`2d63b11`](https://github.com/AUAUST/lib-js-engrenage/commit/2d63b111b10b680f43843aa0395fb1ed4b8a785b) Thanks [@apademide](https://github.com/apademide)! - - Accept issue references and `new-`-prefixed slugs in `planning issue create`

- [`79b02de`](https://github.com/AUAUST/lib-js-engrenage/commit/79b02de904fb5902c521c36730f1549412e4c81e) Thanks [@apademide](https://github.com/apademide)! - - List only existing data and source directories in the synced `files` field

- [`ed67113`](https://github.com/AUAUST/lib-js-engrenage/commit/ed6711321ebc51c5735a51c841cbf7f20a4404d0) Thanks [@apademide](https://github.com/apademide)! - - Fill `@reference` blocks of agent instruction files through `engrenage sync blocks`

- [`ad5d0d3`](https://github.com/AUAUST/lib-js-engrenage/commit/ad5d0d3823b71efd22e21cf486f9220d2708eab6) Thanks [@apademide](https://github.com/apademide)! - - Name the replacement of each removed top-level config key
  - Warn on sync when a package declaring `publishConfig` or `exports` resolves without the `published` trait

- [`03a6c34`](https://github.com/AUAUST/lib-js-engrenage/commit/03a6c3481725c780e036ada8d87c96e8b8e363ce) Thanks [@apademide](https://github.com/apademide)! - - Add a `reporter` option to `loadConfig` and `loadValidatedConfig`
  - Export the `Reporter`, `ReportData` and `ReportingContext` types for extensions
  - Add a `--verbose` option to commands

- [`7b959d3`](https://github.com/AUAUST/lib-js-engrenage/commit/7b959d361af7898abf8834425c84d352c82c1355) Thanks [@apademide](https://github.com/apademide)! - - Fix heredoc bodies read by agent hooks: keep a quoted delimiter's body raw, unescape only `\$`, `` \` ``, `\\` and line continuations otherwise, and strip leading tabs after `<<-`
  - Fix shell syntax error columns counting bytes instead of characters

- [`2e25194`](https://github.com/AUAUST/lib-js-engrenage/commit/2e25194f867d5bba64fe2e06e5b1f822d409cc9e) Thanks [@apademide](https://github.com/apademide)! - - Parse shell commands in the git and issue hooks with one Bash parser
  - Deny hook commands that are not valid shell

- [`6f1e0e6`](https://github.com/AUAUST/lib-js-engrenage/commit/6f1e0e629b9f7879277823f4aca99e631809d8f6) Thanks [@apademide](https://github.com/apademide)! - - Tell a blocked agent to stop again without changing any file

- [`dcc67c3`](https://github.com/AUAUST/lib-js-engrenage/commit/dcc67c373162bbe60692abb2c9c8d97ddcc5bd6e) Thanks [@apademide](https://github.com/apademide)! - - Run every fill target in a sync naming targets

- [`70e36f1`](https://github.com/AUAUST/lib-js-engrenage/commit/70e36f135d6768f49ef8f90886d7dfba43049898) Thanks [@apademide](https://github.com/apademide)! - - Report sync, init, gate and tool command messages through the config's reporter instead of the console
  - Show the agent findings `sync` reports only with `--verbose`, unless they are conflicting, disabled or unsupported
  - Show the progress lines of tool commands, such as `Linting...`, only with `--verbose`
  - Show the `All good!` line of tool commands only with `--verbose`, on stderr, so their stdout holds only the tool's output
  - Return sync target warnings in the gate's `sync --check` output instead of printing them

- [`b4bd210`](https://github.com/AUAUST/lib-js-engrenage/commit/b4bd210ec296a47c82fc3c1fe2998b3544933c50) Thanks [@apademide](https://github.com/apademide)! - - Exclude fixtures and ignored files from Vitest type tests

- [`e32a3bf`](https://github.com/AUAUST/lib-js-engrenage/commit/e32a3bf03045ff1092b0060f8c516cfffcf81a65) Thanks [@apademide](https://github.com/apademide)! - - Type-check assertions in every test file under `vitest --typecheck`

- [`10ae98a`](https://github.com/AUAUST/lib-js-engrenage/commit/10ae98a61e44cb0c753e55019f7bb761f6d973d5) Thanks [@apademide](https://github.com/apademide)! - - Ignore pushed closing commits in `walk check` and the dispatch guard

- [`3bb6a03`](https://github.com/AUAUST/lib-js-engrenage/commit/3bb6a0374742bf01fa09c234ca34991e65c49736) Thanks [@apademide](https://github.com/apademide)! - - Generate the walking skill's agent efforts and freshness from skill frontmatter

## 0.14.1

### Patch Changes

- [`8a80486`](https://github.com/AUAUST/lib-js-engrenage/commit/8a80486d165deac34e2a8221a90a172a50cac1b3) Thanks [@apademide](https://github.com/apademide)! - - Commit pending agent friction and discarded-solutions log lines with every agent commit

- [`c1bc7af`](https://github.com/AUAUST/lib-js-engrenage/commit/c1bc7afff6eafe3c8a579c5fa47b2e8756ac7b46) Thanks [@apademide](https://github.com/apademide)! - Synced VS Code settings run one ESLint fix pass per save (`eslint.codeActionsOnSave.mode: "problems"`).

- [`3903555`](https://github.com/AUAUST/lib-js-engrenage/commit/390355587f72cde36d51d431e5025c578128234b) Thanks [@apademide](https://github.com/apademide)! - ESLint loads `eslint.config.ts` natively in every engrenage invocation and the editor, and the lint hook loads it once per call.

- [`4ddb5e4`](https://github.com/AUAUST/lib-js-engrenage/commit/4ddb5e448dc5c6d378263c6f62daa445f98772d8) Thanks [@apademide](https://github.com/apademide)! - Prettier layout conventions share one statement traversal per file, speeding up formatting.

## 0.14.0

### Minor Changes

- [`deb41c0`](https://github.com/AUAUST/lib-js-engrenage/commit/deb41c03f7c98ccd2c5ef00901fe52a26764ad39) Thanks [@apademide](https://github.com/apademide)! - - Default `build.outDir`, `src.bundled` and the src tsconfig `types` from the selected build tool (Vite: `dist`, bundled, `vite/client`; tsdown: `dist`)
  - Select the build tool the preset prefers when `build.tool` is unset, tsdown for the `library` preset

- [`71bb2b3`](https://github.com/AUAUST/lib-js-engrenage/commit/71bb2b3b46267ec7677e619d1b9d9fd9ea123aae) Thanks [@apademide](https://github.com/apademide)! - The commit gate rejects a commit subject longer than 72 characters, GitHub's cut-off, for every committer: `lefthook.yml` gains a `commit-msg` command running `engrenage gate --message {1} --everyone`, which `engrenage sync` adds to existing files.

- [`acff0fa`](https://github.com/AUAUST/lib-js-engrenage/commit/acff0fa34efae6103a959903971c366420370290) Thanks [@apademide](https://github.com/apademide)! - - Write and reference a shared tsconfig whenever an environment sharing it is active, so a project without `scripts` gets `tsconfig.scripts.json` for its tooling files without `tooling.tsconfig.inherits: false`
  - Activate the tooling environment only when a tooling directory exists or a root file matches `tooling.files`

- [`b5e81cf`](https://github.com/AUAUST/lib-js-engrenage/commit/b5e81cf35621ba0c6f9caac5f5d982e55ad2df84) Thanks [@apademide](https://github.com/apademide)! - - Serve and build Vite from the src directory, keeping the output and env directories at the project root
  - Target the `src.baseline` browsers in Vite builds, as in tsdown builds

### Patch Changes

- [`f4a4d4b`](https://github.com/AUAUST/lib-js-engrenage/commit/f4a4d4ba9968f60616916bfe1cec009841cb63fb) Thanks [@apademide](https://github.com/apademide)! - - Add the `app` preset, preferring Vite as build tool and defaulting `src.host` to `"browser"`
  - Add the `src.host` option, whose `"browser"` value adds the DOM libs to the src tsconfig

- [`a376856`](https://github.com/AUAUST/lib-js-engrenage/commit/a3768568fe1bea46c14472d18c7aca389a128e7e) Thanks [@apademide](https://github.com/apademide)! - - Add `build.minify`, applying the same tsdown and Vite minification locally and in CI
  - Keep function and class names in minified builds of `published` projects by default

- [`d608745`](https://github.com/AUAUST/lib-js-engrenage/commit/d6087451d17b321a62f3db9ff40c0a342a439c11) Thanks [@apademide](https://github.com/apademide)! - `auaust/documented` accepts a block documented only by a public `text` doc tag with a body, such as `@throws {AssertionError} when …`; body-less, `inline`, `code` and internal tags still leave it undocumented.

- [`bd2a871`](https://github.com/AUAUST/lib-js-engrenage/commit/bd2a871c01bff84f00673ba8de40a9129a3d379d) Thanks [@apademide](https://github.com/apademide)! - - Add an `operations` role preset to `@auaust/engrenage/roles`
  - Use the `operations` preset in the config `engrenage init` writes

- [`cef9c12`](https://github.com/AUAUST/lib-js-engrenage/commit/cef9c126e5f0c93db7140c9e922298c1cd2ac099) Thanks [@apademide](https://github.com/apademide)! - - Add `role()` to `@auaust/engrenage/roles`, declaring a project's own role without a preset

- [`fe3274d`](https://github.com/AUAUST/lib-js-engrenage/commit/fe3274d245bfa8ebec318b4432cc4aed359bae09) Thanks [@apademide](https://github.com/apademide)! - - Publish Segment issues under tasks and problems
  - Reject a Segment directly under a Segment

- [`23e72a5`](https://github.com/AUAUST/lib-js-engrenage/commit/23e72a5d4afa941983dcc4658880b1efb0f441b6) Thanks [@apademide](https://github.com/apademide)! - - Add the `static` environment for files served as-is, `public` by default and disabled in `published` projects
  - Set Vite's `publicDir` from the `static` environment
  - Add the `linted` file resource flag, ignoring unlinted resources in ESLint

## 0.13.1

### Patch Changes

- [`4bf7c27`](https://github.com/AUAUST/lib-js-engrenage/commit/4bf7c2741f0b2434909c9b729908be9a349ea911) Thanks [@apademide](https://github.com/apademide)! - `auaust/documented` accepts an overloaded export when any of its signatures is documented, and reports an undocumented one once.

- [`ef7f4c0`](https://github.com/AUAUST/lib-js-engrenage/commit/ef7f4c0a0a91185fa9cc20850694c5206e5f3141) Thanks [@apademide](https://github.com/apademide)! - - `engrenage sync` points each metadata file matcher in `.vscode/settings.json` `json.schemas` at its current schema alone, replacing stale schema paths instead of appending new associations

## 0.13.0

### Minor Changes

- [`f1a77d3`](https://github.com/AUAUST/lib-js-engrenage/commit/f1a77d38eddab61f913e079567632f6191ef6ec0) Thanks [@apademide](https://github.com/apademide)! - - Claude Code denies a message resuming a stopped consultant or integration merger whose context grew past twice its start; skills set the limit with `agent.freshness`
  - The consultant ends each answer with a carry-over its replacement starts from

### Patch Changes

- [`9bf030c`](https://github.com/AUAUST/lib-js-engrenage/commit/9bf030ca931c5430d45c18c0259e797085e48c63) Thanks [@apademide](https://github.com/apademide)! - - Lazy loaders may return the imported module itself, resolved to its default or only export

- [`e4db033`](https://github.com/AUAUST/lib-js-engrenage/commit/e4db033776c62f0c41648a4233b084e80a42eedf) Thanks [@apademide](https://github.com/apademide)! - - The planning sheet rule loads only with issue drafts, so agents that never read a draft no longer load it

- [`78c6efc`](https://github.com/AUAUST/lib-js-engrenage/commit/78c6efcb790b9cd6d2f6efc0d349a849e418203c) Thanks [@apademide](https://github.com/apademide)! - - JSDoc wrapping keeps Markdown links whole and avoids a last line shorter than a third of the width

## 0.12.0

### Minor Changes

- [`3a3ca2a`](https://github.com/AUAUST/lib-js-engrenage/commit/3a3ca2a4edeb509acf4e11df606fef27fcd1c4d1) Thanks [@apademide](https://github.com/apademide)! - - Return `info` lint messages of each edited file to Claude through an async `PostToolUse` hook.

- [`67eac89`](https://github.com/AUAUST/lib-js-engrenage/commit/67eac89c17d58c3657e815fb6d79d17e0369ab2b) Thanks [@apademide](https://github.com/apademide)! - - Print each declared doc tag in its canonical form, `@name {Type} subject - body`, and order JSDoc tags by their declarations, undeclared tags last

- [`103c2ae`](https://github.com/AUAUST/lib-js-engrenage/commit/103c2aeeb2f1d1a8e74668783e379f10a1b35304) Thanks [@apademide](https://github.com/apademide)! - - Move JSDoc layout from ESLint to Prettier, which now also wraps descriptions to the print width: `stylistic.jsdocLayout` is gone from the `defineEslintConfig` options, so options naming it now fail validation
  - Replace `eslint-plugin-jsdoc` with `comment-parser` among the dependencies

- [`c24a50d`](https://github.com/AUAUST/lib-js-engrenage/commit/c24a50d13cd3c6f87e97bd733109ddc466b38177) Thanks [@apademide](https://github.com/apademide)! - Removed the toolkit-only ESLint conventions (`globals` category, `comparisons.noIsNull`, `comparisons.noIsUndefined`, `performance.noToolkitRoot`): `defineEslintConfig` options naming them now fail validation.

### Patch Changes

- [`3446d02`](https://github.com/AUAUST/lib-js-engrenage/commit/3446d02bc2463cbab8cf5ccfa15df9c12b49e08b) Thanks [@apademide](https://github.com/apademide)! - - Add the `apis` role preset to `./eslint/roles`, for the interfaces a domain hands out, with a rule requiring one interface with methods per module

- [`f3e4ab1`](https://github.com/AUAUST/lib-js-engrenage/commit/f3e4ab1494607d6b74d72ad9d56939283f14ce65) Thanks [@apademide](https://github.com/apademide)! - - Add `./docs`, exporting a preset per standard TSDoc and TypeScript tag and `createTagPreset`, as experimental
  - Add the `docs.tags` option and the `docs.tags` slot for extensions to contribute ordered tag declarations
  - Add the `docs.docTags` ESLint convention, reporting undeclared, malformed, repeated and mutually exclusive tags, `@param` and `@typeParam` names absent from the signature, and blocks on overload implementations
  - Accept the `doc`, `docs`, `param` and `params` abbreviations in `stylistic.nameReplacements`

- [`d8973a2`](https://github.com/AUAUST/lib-js-engrenage/commit/d8973a2604564aa7a4a9d5547bf876ddb1002771) Thanks [@apademide](https://github.com/apademide)! - Contracts and entry exports documented in published declarations.

- [`e9dcb0e`](https://github.com/AUAUST/lib-js-engrenage/commit/e9dcb0e8f563b5a4cfa66e1c986b3856dd445f1b) Thanks [@apademide](https://github.com/apademide)! - - Add the `docs.documented` lint convention, reporting at `info` the members of `ports` and `apis` interfaces and the package entry exports without a JSDoc description

- [`54a47f3`](https://github.com/AUAUST/lib-js-engrenage/commit/54a47f3b90bb10dbc5fe1b6d756cfd3f7c670617) Thanks [@apademide](https://github.com/apademide)! - - Add the `eslint.conventions` slot for extensions to contribute ESLint conventions in their own category
  - Export `defineConvention`, `delegateRule`, `defineReplacement`, `defineGlobalReplacement` and `defineImportReplacement` from `./eslint` as experimental

- [`5ebad05`](https://github.com/AUAUST/lib-js-engrenage/commit/5ebad057f3494ba170bd1c1b33cb469c71ea50c1) Thanks [@apademide](https://github.com/apademide)! - - Trim tags declared with `output: "internal"`, such as `@privateRemarks`, from built declarations, keeping declaration maps valid

- [`f67fcf9`](https://github.com/AUAUST/lib-js-engrenage/commit/f67fcf949b37107eb0eeab11c467b2b020414b62) Thanks [@apademide](https://github.com/apademide)! - - Drop JSDoc from the JavaScript output of libraries shipping declarations.

- [`4d69568`](https://github.com/AUAUST/lib-js-engrenage/commit/4d69568a0561bb2843ec87e460eb35525da32392) Thanks [@apademide](https://github.com/apademide)! - - Add the experimental `declarations` config key, reading a source file's exported declarations with their parsed doc tags per signature

## 0.11.2

### Patch Changes

- [`28de7f3`](https://github.com/AUAUST/lib-js-engrenage/commit/28de7f3fbd89b802b405a2aedc6d124ecf49c26b) Thanks [@apademide](https://github.com/apademide)! - - Enforce multiline JSDoc, a blank line before tags, and description tags before other tags.

## 0.11.1

### Patch Changes

- [`d0fcbca`](https://github.com/AUAUST/lib-js-engrenage/commit/d0fcbca512a77b819530c4369dc721b9c5419629) Thanks [@apademide](https://github.com/apademide)! - Claude sessions and subagents record their runs (turns, tools, tokens, context, stops) under the gitignored `.ai/stats` on each stop, and `engrenage agents stats` reports a session's runs by role and agent in weighted units.

- [`a50441c`](https://github.com/AUAUST/lib-js-engrenage/commit/a50441c8403e583a073fa16741e2bff4f598b148) Thanks [@apademide](https://github.com/apademide)! - Claude agents declare a `tools` allowlist, so they no longer inherit the client's whole tool surface.

- [`aeb204e`](https://github.com/AUAUST/lib-js-engrenage/commit/aeb204ebecf07b8fe63fb75720561f2c94a9cd9d) Thanks [@apademide](https://github.com/apademide)! - Built-in extensions register in the order of their names, so their contributions, such as `.prettierignore` groups, come out in the same order from source and from the built package.

- [`87862a2`](https://github.com/AUAUST/lib-js-engrenage/commit/87862a220120e3d6582977b1bd4e86e4d507d05e) Thanks [@apademide](https://github.com/apademide)! - Concurrent walks integrate leaves through one resumed, light merger per segment and run a full review merger at each segment's close, as sequential walks do.

## 0.11.0

### Minor Changes

- [`141bf58`](https://github.com/AUAUST/lib-js-engrenage/commit/141bf58525bccca232cda22741823a9cd32614fb) Thanks [@apademide](https://github.com/apademide)! - - Report inverted comparisons such as `!(a !== b)` with `sonarjs/no-inverted-boolean-check`, and autofix negated equalities to the opposite operator; negated relations stay unfixed since inverting them changes results with `NaN`

- [`24ab536`](https://github.com/AUAUST/lib-js-engrenage/commit/24ab536d07ad9490c31e9de8e097b8104bdf6720) Thanks [@apademide](https://github.com/apademide)! - - Rename the `issue-planning` and `issue-walking` skills to `planning` and `walking`; `sync agents` moves the former skill directories and rewrites references to their former fragments, from a skill's new `formerly` frontmatter list

- [`58bd25b`](https://github.com/AUAUST/lib-js-engrenage/commit/58bd25ba734cb75ebfc31c3982cc0673c2bd867e) Thanks [@apademide](https://github.com/apademide)! - - `planning walk check` prints the tree parent first and reports the ready set, every issue actionable in turn (all of a segment's open leaves, the first open item of a sequence), before the next issue

### Patch Changes

- [`c637c49`](https://github.com/AUAUST/lib-js-engrenage/commit/c637c49eb429af6446f98e24b895d3a5e2fdab78) Thanks [@apademide](https://github.com/apademide)! - Ignore `.claude/worktrees` by default, so agent worktrees inside a checkout stay out of git, lint, format and test runs.

- [`731f745`](https://github.com/AUAUST/lib-js-engrenage/commit/731f7457897636e452f03db140f93ff00d152cdc) Thanks [@apademide](https://github.com/apademide)! - - Claim a registered repository's issue as `<repo>.<n>` with `planning issue claim`, without the `drafting` lock, and write every reference in its draft as `#{<repo>.<n>}`
  - Fail `planning issue check` on a bare `#<n>` in a draft of another repository
  - Report issues of other repositories that a publish set re-parents without claiming them

- [`c1ff71e`](https://github.com/AUAUST/lib-js-engrenage/commit/c1ff71ee8f953b7c29c5afd7c03e9bf098f14686) Thanks [@apademide](https://github.com/apademide)! - - Walk up to four independent leaves at once, each worker or debugger in its own worktree, integrating finished leaves one at a time; "pool <n>", "no pool" or "sequential" in the walk request sets the pool size

- [`eaf38f0`](https://github.com/AUAUST/lib-js-engrenage/commit/eaf38f0444a040b049140f827567ecd60b6dab7c) Thanks [@apademide](https://github.com/apademide)! - - Report a stale `Open questions` Blockers value once at dispatch, and describe registered-repository refs in `planning issue claim`

- [`064dee8`](https://github.com/AUAUST/lib-js-engrenage/commit/064dee86924e0d8da3e2decd6083c4052b7a722c) Thanks [@apademide](https://github.com/apademide)! - - Dispatch the worker, debugger, analyser, backlogger, banker and scratcher agents only when a skill or the user asks for them, and do requested work in the session otherwise

- [`1e09ca9`](https://github.com/AUAUST/lib-js-engrenage/commit/1e09ca90847cf6356e1fddcb3fa28e5b27117549) Thanks [@apademide](https://github.com/apademide)! - - Apply the published check's Blockers rule in the draft check and publish

- [`1fbe866`](https://github.com/AUAUST/lib-js-engrenage/commit/1fbe866d0bfd11246c77a15bdc4b396b2594eb8f) Thanks [@apademide](https://github.com/apademide)! - - `planning issue publish` no longer reports a `body` conflict when a claimed draft or its merge base differs from GitHub only by formatting; `planning issue claim` writes both files already formatted

- [`e27f946`](https://github.com/AUAUST/lib-js-engrenage/commit/e27f94689e5a34e8b07e1b4cbd716fc6a0e337b2) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage jscpd:new <ref>` to list by name the clones added since a git ref
  - Report in the gate only the new clones of the gate's files

- [`18b72c5`](https://github.com/AUAUST/lib-js-engrenage/commit/18b72c537900b6e024686b85d5eeb42ac20009e1) Thanks [@apademide](https://github.com/apademide)! - - Explain how to quote a manifest reference that YAML reads as a comment

- [`8eeff8a`](https://github.com/AUAUST/lib-js-engrenage/commit/8eeff8a4a942e6d537bd578788aaa3a8d33b95b2) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage planning issue release` to clear a stale `Drafting` claim

- [`d011e00`](https://github.com/AUAUST/lib-js-engrenage/commit/d011e0003e724437ec78e70ef037e0c16def3d42) Thanks [@apademide](https://github.com/apademide)! - - Record a created issue on disk before its Blockers write in `planning issue publish`, so a failed publish never creates it twice

- [`2d81de9`](https://github.com/AUAUST/lib-js-engrenage/commit/2d81de9dfab0e878761c5d7c244ec1c0df1f6843) Thanks [@apademide](https://github.com/apademide)! - - Fix `planning issue publish` failing half-way when a draft's `subIssues` takes an issue from a parent outside the set
  - Fail `planning issue publish` before any write when that parent is a Plan, naming the `planning issue claim` command

- [`d8cdf68`](https://github.com/AUAUST/lib-js-engrenage/commit/d8cdf682e09d8828aff944f8c21976665830f2a2) Thanks [@apademide](https://github.com/apademide)! - - End `planning issue publish` output with one `<stem>: published as <reference>` line per draft, after all body diffs

- [`af6aa73`](https://github.com/AUAUST/lib-js-engrenage/commit/af6aa73f06496b69168e978c65136b3dcf76c081) Thanks [@apademide](https://github.com/apademide)! - - Add the `merging` skill and its `merger` agent: walks review each concurrent leaf before integration, rebasing it when siblings landed first, and each closed segment of a sequential walk

## 0.10.0

### Minor Changes

- [`3680d89`](https://github.com/AUAUST/lib-js-engrenage/commit/3680d89599e9660e8f23cc3a8cd22b71f8faeda7) Thanks [@apademide](https://github.com/apademide)! - - Fill directives inside agent fragments from the `agents.fillers` slot before `@reference` blocks are synced, and generate whole rule files from the `agents.rules` slot; the project map now comes from these slots
  - Block directive names may contain hyphens

- [`1238a32`](https://github.com/AUAUST/lib-js-engrenage/commit/1238a32ebd15c19e26bcceaae351d9845bfc538e) Thanks [@apademide](https://github.com/apademide)! - - Add the `barrel-blocks` sync target, which fills each `// @barrel <role>` block in the `index.ts` and `entry.ts` files of every environment, keeping the hand-written lines around it, and which `sync --check` checks. A block lists the role's modules per its export contract: those of the barrel's own domain or, for a `collected` role, its public modules across the environment, where default exports sharing a file name take the camelCase of their domain path. `// @barrel domains` in an environment's root entry re-exports what the generated root entry would. An unknown role fails sync
  - Stop filling `// @barrel <glob> <mode>` blocks: name the role instead
  - Remove `syncBarrels` and the `BarrelMode` type from `@auaust/engrenage/typescript`
  - Let `syncBlocks` fillers and `FileSync.update` return a promise; `syncBlocks` now returns one

- [`4ec1db1`](https://github.com/AUAUST/lib-js-engrenage/commit/4ec1db1a0c9ceeeee76853f47ea3af523d51acc4) Thanks [@apademide](https://github.com/apademide)! - - Workers run at `low` effort by default and `medium` for `involved` or `complex` leaves; debuggers keep `medium`, `low` for `trivial` and `high` for `complex`
  - Skill agents declare their effort per `complexity` in `agent.efforts`; Codex gets one `<agent>_<effort>` profile per effort it names besides the default, replacing the fixed `_low` and `_high` profiles of gated agents

- [`9f97dd4`](https://github.com/AUAUST/lib-js-engrenage/commit/9f97dd4d5b3a317a81bb4fc3f9535dea38730bed) Thanks [@apademide](https://github.com/apademide)! - - Issue relations, Roadmap lines and header chains carry their repository: `planning issue claim` keeps the gist and sections of a Roadmap line naming `<owner>/<repo>#<n>`, header chains follow parents into other repositories, and `planning walk check` fetches each sub-issue and blocker from its own repository and names another repository's issue as `<owner>/<repo>#<n>`

- [`95787de`](https://github.com/AUAUST/lib-js-engrenage/commit/95787de8ec9f228870ac4ef6fa96c64951ed1072) Thanks [@apademide](https://github.com/apademide)! - - Replace a role's `file` callback and `fileDescription` with `file: { resolve, description }`. Upgrade: move the callback into `resolve` and its `fileDescription` into `description`

- [`02cd314`](https://github.com/AUAUST/lib-js-engrenage/commit/02cd314d96273e2f2b5437e7cf182ef816790c16) Thanks [@apademide](https://github.com/apademide)! - - Add the collects domain field: an entry re-exporting a role from every domain

- [`1261a89`](https://github.com/AUAUST/lib-js-engrenage/commit/1261a89310f80e374c2a03192118813e3eaf20c6) Thanks [@apademide](https://github.com/apademide)! - - Move the global maps extensions augment into the type-only `Engrenage` namespace: `EngrenageConfigInput`, `EngrenageSections`, `EngrenageSlots`, `EngrenageFormatters`, `EngrenagePresets`, `EngrenageEnvironments`, `EngrenageBuildTools` and `EngrenageAgentRuntimes` become `Engrenage.ConfigInput`, `Engrenage.Sections`, `Engrenage.Slots`, `Engrenage.Formatters`, `Engrenage.Presets`, `Engrenage.Environments`, `Engrenage.BuildTools` and `Engrenage.AgentRuntimes`
  - Rename the exported `EngrenageSlots` type to `ConfigSlots`
  - Allow declaration-only namespaces in the shared ESLint preset's `@typescript-eslint/no-namespace`

- [`f2a8355`](https://github.com/AUAUST/lib-js-engrenage/commit/f2a8355712211c50ae6553c165200ea8fb178efa) Thanks [@apademide](https://github.com/apademide)! - - Add the `@auaust/engrenage/extensions` entry for extension authors: `defineExtension`, the option declarers, and the extension, section, file, sync, gate and init contracts, each marked stable or experimental; experimental contracts may break in a minor release before 1.0
  - Move `loadConfig`, `loadValidatedConfig` and `LoadedConfig` from `@auaust/engrenage/config` to `@auaust/engrenage/extensions`
  - Accept nested lists in `extensions`, flattened in listed order
  - Add `root` to extensions: `engrenage sync agents` reads the agent fragments an active extension's package exports under `./agents/<kind>/*.md`
  - Add `compatibility.engrenage` to extensions: a semver range the running engrenage must satisfy

- [`9a1db32`](https://github.com/AUAUST/lib-js-engrenage/commit/9a1db32e19ae905624100a0a7a33950b17269584) Thanks [@apademide](https://github.com/apademide)! - - Export the resolved structure types from `@auaust/engrenage/extensions`, marked experimental: `ResolvedStructure`, `EnvironmentStructure`, `ResolvedRoleContract` and the types they reference, so an extension reads `await config.resolve("structure")` instead of re-deriving domains and roles
  - Deep-freeze the resolved structure: its nodes, role files, file names and roles are read-only at runtime

- [`cc50547`](https://github.com/AUAUST/lib-js-engrenage/commit/cc5054720cfe8a604149b3ec984fa2c3269ca326) Thanks [@apademide](https://github.com/apademide)! - - Add the `barrels` sync target, which writes from the project structure, with a generated header: the `entry.ts` of each public domain without `index.ts`, re-exporting its `collected` public roles; one `index.ts` per directory of each `index: true` role; and the environment's root entry unless it exists without that header, re-exporting each public domain's entry, as a namespace named after its package subpath by default, and each global `index: true` role's barrel declaring `reexport`. It deletes the barrels it generated once their domain or role disappears, and `sync --check` checks them
  - Add the domain options `reexport` (`namespace`, `flat` or both as a list: how the root entry re-exports the domain) and `public` (whether the domain is a package entry before its `entry.ts` exists; `false` fails beside an existing `entry.ts`), on `domains` entries and `.domain.json`
  - Add the role contract entry `reexport`, taken only by a global role with `index: true`: how the root entry re-exports the role's barrel; unset, it does not
  - Add the `barrels.exports` slot, through which an extension adds or renames the exports of each generated barrel (aliases, derived names); its `BarrelExport`, `BarrelExportsEntry` and `BarrelExportsResolver` contracts and `ReexportMode` are exported from `@auaust/engrenage/extensions`, marked experimental

- [`8c89769`](https://github.com/AUAUST/lib-js-engrenage/commit/8c89769226604c8c1bbb3945a0f4fca7977de832) Thanks [@apademide](https://github.com/apademide)! - - `engrenage github fetch` writes `.engrenage/github.json`: labels of every registered repository and issue types, fields and pinned fields of their organizations, with GitHub's ids; it fails first on a token missing the `repo` or `read:org` scope

- [`5314172`](https://github.com/AUAUST/lib-js-engrenage/commit/53141722f7338e06f17211987b5a26207cf8117d) Thanks [@apademide](https://github.com/apademide)! - - Let global roles import other domains' public roles with import type

- [`06593fe`](https://github.com/AUAUST/lib-js-engrenage/commit/06593fee960cd556bab856f9d37b2dcd7fea6f26) Thanks [@apademide](https://github.com/apademide)! - - Report a concise arrow on a line wider than `format.lineWidth` under `auaust/no-complex-concise-arrows`, fixed into a block body so Prettier can break the line; on nested arrows, only the outermost of the line

- [`15d1363`](https://github.com/AUAUST/lib-js-engrenage/commit/15d13636d56be8561f027e2b4173f537239430e5) Thanks [@apademide](https://github.com/apademide)! - - Add the namespace option `children: "domains"`, which classifies every child directory of the namespace as a domain without an `index.ts` or a `domains` entry; project maps mark such namespaces `[domains]`

- [`5cf1434`](https://github.com/AUAUST/lib-js-engrenage/commit/5cf1434f91fb0de87d498cdd4196339c80664e33) Thanks [@apademide](https://github.com/apademide)! - Planning drafts reference and create issues in registered repositories: `#{<repo>.<n>}` and `#{<repo>.new-<slug>}` resolve through the registry, `planning issue create --repo <repo>` drafts an issue there, `check` checks issues of registered repositories, and `publish` renders every reference relative to the issue's repository. `claim` refuses issues of other repositories.

- [`01c8443`](https://github.com/AUAUST/lib-js-engrenage/commit/01c844377ad98ded9da1606951ce38a521a02045) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage planning issue create <type>`, writing `.ai/issues/new-<slug>.draft.md` with the type's manifest (title, type, labels, pinned fields with their options as comments, `subIssues`, `blockedBy`) and its contract's body skeleton; `--parent` lists it in the parent draft's `subIssues`
  - Add `engrenage planning issue check <refs>`: a draft is checked locally for its manifest against the GitHub snapshot, its body against its type's contract, generated sections, references outside the checked drafts and cycles; an issue number is checked on GitHub as before
  - Remove `engrenage issues`: `engrenage issues check <n>` is now `engrenage planning issue check <n>`
  - Issue bodies are checked only against their declared type's contract, never a type guessed from their sections: the `gh` hook no longer checks the body of `gh issue create`

- [`afc4a15`](https://github.com/AUAUST/lib-js-engrenage/commit/afc4a158962620a63803cceaafb2a53e6a3aa885) Thanks [@apademide](https://github.com/apademide)! - - Render issue header chains at `engrenage planning issue publish` from the tree: a draft's header holds only `<sections>: <gist>`, and `claim` strips the chain
  - Fail `engrenage planning issue check` on a draft header starting with a reference, and on a listed child draft without a header line or with the placeholder left as written
  - Fail `engrenage planning issue publish` on an issue whose header line does not match its ancestors, and on a set that changes the ancestors of issues outside it
  - Write the `<sections>: <gist>` header placeholder in `engrenage planning issue create --parent` drafts of types with a header

- [`ea0055e`](https://github.com/AUAUST/lib-js-engrenage/commit/ea0055ea5a3d9c6eb625bcf7b0a3add366d982ba) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage planning issue claim <refs>`: writes `.ai/issues/<n>.md` with the manifest and body as fetched and `<n>.draft.md` with the issue's manifest and body, a Plan's **Roadmap** turned into `subIssues`, then adds `Drafting` to its Blockers
  - Add `engrenage planning issue publish <refs>`: validates the set, merges each claimed issue three-way, per manifest key and for the body, with its GitHub changes since the claim, creates new issues, sets title, body, type, labels, fields, state, sub-issues and blocked-by, renders Plan roadmaps, clears `Drafting`, prints each issue's diff and deletes its files; an interrupted publish resumes from the created issues' drafts

- [`d3fb9e0`](https://github.com/AUAUST/lib-js-engrenage/commit/d3fb9e00df573398af2f401223c7d6ac3c7ac7d3) Thanks [@apademide](https://github.com/apademide)! - - `github.protocol` maps each meaning of the issue protocol (types, fields, options, close reasons) to its GitHub name; issue checks and the walk check read names through it
  - `engrenage sync agents` generates `.claude/rules/planning-sheet.md` from `.engrenage/github.json`: registered repositories, their labels, and every type, field and option with its meaning and description; it fails on a mapped name the snapshot lacks, and without a snapshot it warns and describes each meaning's intent
  - Shared skills name protocol meanings instead of GitHub names

- [`bd92762`](https://github.com/AUAUST/lib-js-engrenage/commit/bd92762a38f8e2e3bc74287fb6ad8e67dfdc7f3f) Thanks [@apademide](https://github.com/apademide)! - The planning, debugging and analysis skills draft issues through `planning issue create`, `claim`, `check` and `publish`, with no GitHub API mechanics; the planner in consultant mode claims and publishes each update at once. `planning issue check` fails on an empty draft section. The `gh` hook checks a `.draft.md` body file like any other body file and no longer reads bodies piped from drafts.

- [`f12d1e2`](https://github.com/AUAUST/lib-js-engrenage/commit/f12d1e2f040d335e89aa1cf756410579f0886a13) Thanks [@apademide](https://github.com/apademide)! - - Rename the `openQuestions` blocker meaning to `questions`: set its GitHub option under `questions` in the issue protocol options; its default GitHub name stays `Open questions`

- [`599ad25`](https://github.com/AUAUST/lib-js-engrenage/commit/599ad2553d74de9fbd19896a5a81512eecf9faf4) Thanks [@apademide](https://github.com/apademide)! - - `--repo` and `gh` issue writes accept a repository short name: the current package and its installed same-scope dependencies register under their unscoped names, and `github.repositories` adds, replaces or drops entries

- [`27215be`](https://github.com/AUAUST/lib-js-engrenage/commit/27215bed56bd94428a65a1fb7aa119b0ead95e81) Thanks [@apademide](https://github.com/apademide)! - `subpath: true` also exposes the barrel of a public `index: true` role, as `./<role directory>` from the environment root or `<domain subpath>/<role directory>` from a public domain.

- [`bc5c7b9`](https://github.com/AUAUST/lib-js-engrenage/commit/bc5c7b986e5fc85b3c339ecb3ecb6dc24b19d523) Thanks [@apademide](https://github.com/apademide)! - - Add the companions role option: files each module of a role requires, declared as `{ resolve, description }`, reported by lint and described in the project map

- [`f80c183`](https://github.com/AUAUST/lib-js-engrenage/commit/f80c1837fd9371af28204929fceab09044e949d3) Thanks [@apademide](https://github.com/apademide)! - - A role's `exports` takes `{ values, types }` to check value and type exports apart; a string still sets both
  - The `utils` preset accepts named type exports beside its value, and the `types` preset exports no value
  - A type-only role fails at config resolution when it exports values
  - Project maps list each role's export axes

- [`615c4df`](https://github.com/AUAUST/lib-js-engrenage/commit/615c4dfa8a1675e4e416e1201fa8b804e9f0fcf2) Thanks [@apademide](https://github.com/apademide)! - - Show companions and barrel options in the project map

- [`c83eda5`](https://github.com/AUAUST/lib-js-engrenage/commit/c83eda517a2202ec4d945c0e9b8781b52ba281a2) Thanks [@apademide](https://github.com/apademide)! - - A file role's `subpath: true` exposes each of its files at a public domain's root as `<domain subpath>/<file name>`, without a `src.exports` line; it needs a public role with static `file` names or globs
  - The `constants` preset sets `subpath: true`, newly exposing `./baseline/constants`, `./format/constants`, `./package/constants` and `./roles/constants`
  - A domain's import surface lists its public file roles' modules

- [`d08a4d1`](https://github.com/AUAUST/lib-js-engrenage/commit/d08a4d1d42c82d7a0fcf4255d1a5b1a8acaa602c) Thanks [@apademide](https://github.com/apademide)! - - Expose the environment root's entry as the package root without a src.exports line

- [`303aeed`](https://github.com/AUAUST/lib-js-engrenage/commit/303aeede91ff5e55dffe550519948046c68ecec7) Thanks [@apademide](https://github.com/apademide)! - - Add index "root", generating a role's barrels at the environment root only

- [`a3eb66e`](https://github.com/AUAUST/lib-js-engrenage/commit/a3eb66e4425dd43f0d2ce4605c042b5967754376) Thanks [@apademide](https://github.com/apademide)! - - Add subpath "root", exposing a role at the environment root only, and expose root file roles with subpath

- [`9632100`](https://github.com/AUAUST/lib-js-engrenage/commit/963210054cb86edd98cdd247746bb83690cd71fa) Thanks [@apademide](https://github.com/apademide)! - - Fix the `claude` and `codex` agent runtimes and the `shopify-theme` preset typed as unknown against the published declarations
  - Export each built-in extension on its own from `@auaust/engrenage/builtins`, sub-domain extensions included
  - Add the `collected` role option, letting other domains import a role's modules inside sub-domains without going through their parent domains' surfaces; the `extension` role sets it
  - Reject an extension importing its sub-domains' extensions in the `extension-imports` rule

- [`3597574`](https://github.com/AUAUST/lib-js-engrenage/commit/359757459d70cdf783f73c7f4819ed041a1dbec6) Thanks [@apademide](https://github.com/apademide)! - - Add the `generate` sync stage, run before `write` and `check`: targets after it read the structure, aliases and source exports afresh, so one `sync` settles the files derived from generated sources
  - Resolve the structure from the staged files, so it sees files written or removed earlier in the same run
  - Add `forget` to loaded configs, dropping their resolved keys

- [`821cf2a`](https://github.com/AUAUST/lib-js-engrenage/commit/821cf2a87c508d217051ca6a862bade51165789a) Thanks [@apademide](https://github.com/apademide)! - - Test files match `.test` alone by default; a project using `.spec` files must set `tests.suffix` (`.spec` or `.{spec,test}`)

### Patch Changes

- [`e63f161`](https://github.com/AUAUST/lib-js-engrenage/commit/e63f1611dc14b4e1e79d996bac3ea79971fc83bc) Thanks [@apademide](https://github.com/apademide)! - - The analysis skill and analyser agent record each finding as the issue type it calls for: `problem` for a defect, `task` for accepted work, `idea` for work not accepted yet, `resource` for reports, specifications and references

- [`b1af76f`](https://github.com/AUAUST/lib-js-engrenage/commit/b1af76fb4a1e14cdcc980da956f0c91f140a1ce1) Thanks [@apademide](https://github.com/apademide)! - - Fix generated barrels' export order to match the export order lint

- [`9632100`](https://github.com/AUAUST/lib-js-engrenage/commit/963210054cb86edd98cdd247746bb83690cd71fa) Thanks [@apademide](https://github.com/apademide)! - - Fix barrel globs matching file names case-insensitively on case-insensitive filesystems

- [`ac5085b`](https://github.com/AUAUST/lib-js-engrenage/commit/ac5085b1639150c68b6d6086b717d78390e93644) Thanks [@apademide](https://github.com/apademide)! - - Add the `brain` commit type for agentic programming: instructions, settings and agents' records no longer go under `imp`, `docs` or `config`

- [`51d5604`](https://github.com/AUAUST/lib-js-engrenage/commit/51d56042f9e545a657450d6cdefa954e8725066d) Thanks [@apademide](https://github.com/apademide)! - - Fix collecting entries failing the import-surfaces lint, and collected roles enabled in another namespace

- [`74499d7`](https://github.com/AUAUST/lib-js-engrenage/commit/74499d7b7c7ce938b2ce786b0d70b7197bbab8a0) Thanks [@apademide](https://github.com/apademide)! - Agent skills title issues without prefix, in sentence case without trailing punctuation, and label them with the repository's labels whose description fits the issue.

- [`287e16c`](https://github.com/AUAUST/lib-js-engrenage/commit/287e16cc62f8ca5d278bacd591e77ca59ac7846b) Thanks [@apademide](https://github.com/apademide)! - - Loading the config no longer loads the GitHub issue and Git engines

- [`b78f05f`](https://github.com/AUAUST/lib-js-engrenage/commit/b78f05fc8eb305c7ce30e71f85b6e904c8ec2ca6) Thanks [@apademide](https://github.com/apademide)! - - Format every commit's staged files: `engrenage gate --everyone` runs the gate steps contributed for everyone, Prettier among them, restages their fixes and refuses partially staged files; Lefthook always installs the human command

- [`964c3d9`](https://github.com/AUAUST/lib-js-engrenage/commit/964c3d95f0e770481ebe13b586860298ab00d6a7) Thanks [@apademide](https://github.com/apademide)! - Vitest no longer collects tests from paths Git ignores, including those ignored only through `.git/info/exclude` or the global excludes file, such as agent worktrees

- [`fd4cd21`](https://github.com/AUAUST/lib-js-engrenage/commit/fd4cd21945c2c63c20647bdffc038333b32136ec) Thanks [@apademide](https://github.com/apademide)! - `engrenage planning issue claim`, `check` and `publish` accept refs space-separated as well as comma-separated.

- [`7bf3141`](https://github.com/AUAUST/lib-js-engrenage/commit/7bf3141771e27dfa7b0aa175067f3e7a043ef87f) Thanks [@apademide](https://github.com/apademide)! - - `planning issue create` takes a type's meaning or its GitHub name, in any case

- [`a87edd9`](https://github.com/AUAUST/lib-js-engrenage/commit/a87edd91d1a27c2747a15831ad0b4a8c30c78e0d) Thanks [@apademide](https://github.com/apademide)! - Init no longer fails with `ERR_PNPM_IGNORED_BUILDS` after adding lefthook: the workspace settings now deny lefthook's build script, whose hook install the lefthook step runs itself.

- [`49b063b`](https://github.com/AUAUST/lib-js-engrenage/commit/49b063b6d2edde85eff901f33327e81ca1bfacc4) Thanks [@apademide](https://github.com/apademide)! - - Fix generated `lefthook.yml` leaving a dangling YAML anchor when a condition is shared between commands

- [`750792b`](https://github.com/AUAUST/lib-js-engrenage/commit/750792b52979090f26335ec2a9d34bfa7767914f) Thanks [@apademide](https://github.com/apademide)! - The generated `.gitignore` no longer lists `.eslintcache`

- [`554d7b7`](https://github.com/AUAUST/lib-js-engrenage/commit/554d7b7317338a131bd8f74f1643034f90f636f7) Thanks [@apademide](https://github.com/apademide)! - - Reach GitHub through Octokit in `engrenage issues check` and the agent hooks, bundled into `dist`, so installs are unchanged. A failed request now names its method and URL along with GitHub's message

- [`10f5700`](https://github.com/AUAUST/lib-js-engrenage/commit/10f57005b64d55fae9c380647e3297c8a0ed140a) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage planning walk check <n>`, reporting a whole issue tree in walk order and its next actionable issue in one run

- [`f047f44`](https://github.com/AUAUST/lib-js-engrenage/commit/f047f44adb94d694e0cf9e21af48da213c2ccece) Thanks [@apademide](https://github.com/apademide)! - - Sharded test jobs of the generated workflows run to completion, so one CI run reports every failing shard

- [`a0356ba`](https://github.com/AUAUST/lib-js-engrenage/commit/a0356ba1dd828a9b68a3bd23ce9e160ebc766de5) Thanks [@apademide](https://github.com/apademide)! - - Fix a role barrel deleted by sync still listed in its domain's entry until the next sync

- [`2ea0c36`](https://github.com/AUAUST/lib-js-engrenage/commit/2ea0c36debecfb696eeda551ccaf21ef01926c93) Thanks [@apademide](https://github.com/apademide)! - - Add the `state` file resource, locating the `.engrenage/` directory that holds engrenage's project state

- [`0309554`](https://github.com/AUAUST/lib-js-engrenage/commit/0309554e72eeb0b7ed1107d61c3289dc10c0dda9) Thanks [@apademide](https://github.com/apademide)! - `engrenage structure` draws each environment as the project map's box-drawing tree, adding each node's kind, role, effects and classification source.

- [`d9b1ecb`](https://github.com/AUAUST/lib-js-engrenage/commit/d9b1ecbb2863c4bf4d88c9ac8007ea31046a1393) Thanks [@apademide](https://github.com/apademide)! - A failing sync check, such as `publishing`, no longer discards the files `engrenage sync` writes: sync writes them, reports every failed check and exits with code 1.

- [`688762b`](https://github.com/AUAUST/lib-js-engrenage/commit/688762b76e347630e37ccd28c06c269ee673874c) Thanks [@apademide](https://github.com/apademide)! - Tool commands print their status and success messages on stderr, so machine-readable output like `engrenage eslint --format json` stays parseable

- [`2654f21`](https://github.com/AUAUST/lib-js-engrenage/commit/2654f21c6579b80d2a28e17487a65b0781184c69) Thanks [@apademide](https://github.com/apademide)! - - Bundle the manifest's `inlinedDependencies` by default in `defineTsdownConfig`

## 0.9.0

### Minor Changes

- [`1b41ec7`](https://github.com/AUAUST/lib-js-engrenage/commit/1b41ec79e25d34b49fefaf703ffc168c06586a32) Thanks [@apademide](https://github.com/apademide)! - - Run the library workflows' check, test and build as parallel jobs; the publish workflow releases in a final job that waits for all three and reuses the build job's output. Upgrade: run `engrenage sync` to regenerate the workflows, and update any required status checks to the new job names.
  - Add the `github.testShards` option, splitting the tests into that many parallel CI jobs through Vitest's `--shard`
  - Fix the publish step looking up a private package anonymously, which made changesets retry the published version on every push to the base branch: the release step now receives `NPM_READ_TOKEN`
  - Serialize the publish workflow runs of a branch

### Patch Changes

- [`f1078f9`](https://github.com/AUAUST/lib-js-engrenage/commit/f1078f997bba248d6617f1019504ea0f974279b8) Thanks [@apademide](https://github.com/apademide)! - - Speed up every `engrenage` run, the gate's checks included, by caching compiled modules through Node's compile cache

- [`96241d0`](https://github.com/AUAUST/lib-js-engrenage/commit/96241d0e8e359b5f78add8edc5f8eeaf7ed29a9c) Thanks [@apademide](https://github.com/apademide)! - - Speed up the gate: `typecheck`, `structure --check` and `sync --check` run in the gate's process instead of a new `engrenage` process each, so only `tsc` is spawned; `sync --check` runs on its own copy of the config, so its staged files never reach the other checks

## 0.8.0

### Minor Changes

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Replace the `agents.budgets` keys `plan`, `block` and `task` with `goal`, `context`, `doneWhen`, `comment`, `backlogEntry` and `debtEntry`, beside a `warn | deny` mode. Upgrade: rename the keys you set.
  - **Breaking**: Remove the `edit` hooks and commands; `engrenage sync` drops them from `.claude/settings.json` and `.codex/hooks.json` and removes stale engrenage hooks, leaving the project's own. Upgrade: run `engrenage sync`.
  - Add `engrenage gate [--staged | --worktree]`, fixing and checking the changed files (ESLint, Prettier, types, structure, sync, related tests, `agents.gate.commands`) and warning on over-budget backlog or debt entries; the `agents.gate` option; and the lefthook init step with `engrenage sync lefthook`, running the gate before agent commits
  - Add `engrenage issues check <number>`, checking an issue against the issue contract; untyped bodies with neither **Goal** nor **Steps** get no structure check
  - Add `engrenage agents claude|codex hook github`, checking every `gh issue create|edit|comment` of a shell command, bodies piped from `.draft.md` files included, against the issue contract and the **Goal**, **Context** and **Done when** budgets
  - Add `engrenage agents claude hook dispatch`, denying `worker` or `debugger` dispatches whose issue is not ready
  - Add `engrenage agents claude hook git` and matching settings rules, denying `--no-verify`, `LEFTHOOK=0` and `core.hooksPath` bypasses of the commit gate
  - Add `gate: true` to skill `agent:` blocks, syncing a `Stop` hook that sends a subagent back once with the gate's failures
  - Exit hook commands with code 2 and a message when they cannot load the CLI
  - Add `effort` to skill `agent:` blocks and the `agents.subagentCacheTtl` option (`1h`, synced into `subagentPromptCacheTtl`), and fit each shipped agent's model and effort to its role
  - Generate a project map overview in `.claude/rules/project-map.md` and one map per environment, loaded only for its files, pointed to by the default `structure` AGENTS.md section
  - Add the `writing` AGENTS.md section, on by default, with density, structure and length rules for everything agents write
  - Add the `issue-walking` skill, walking a planned issue tree and dispatching each task to a worker before reviewing and committing it
  - Write plans as indexes and tasks as deltas naming their ancestors, with nested plans bounding what workers read
  - Draft planner and debugger issue edits in `.ai/issues/` and publish them in one flush, weigh user requests in the decision protocol, and dispatch Complexity `Trivial` issues at low effort
  - Remove links to engrenage repository documents from the shared skills

- [`86bd0b3`](https://github.com/AUAUST/lib-js-engrenage/commit/86bd0b30b1621dd1e45ff6d8600de82ec64681dc) Thanks [@apademide](https://github.com/apademide)! - - Name `default` barrel exports after their directories below the glob's static base when every matched module shares one file name

- [`690f393`](https://github.com/AUAUST/lib-js-engrenage/commit/690f393ab79fc09397aa1156c22fdcdf73bea2a1) Thanks [@apademide](https://github.com/apademide)! - - Select the build tool (`build.tool`), the formatter (`format.formatter`) and the preset (`preset`) among the engines extensions contribute; `false` selects none, and an unset `build.tool` or `format.formatter` selects the only active engine
  - Let a preset contribute option values by input path, replacing the defaults of those options; the config's own input wins
  - Check `agents.preferred` against the agent runtimes extensions contribute
  - Pass the loaded config to a `Formatter`, and to `formatContent` and `formatFile`, instead of the project root
  - Resolve `preset` to the selected preset entry, or `false`

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Write the GitHub workflows at the repository root, with the project directory as `working-directory`. Upgrade: run `engrenage sync`, then delete workflows left in a nested project's `.github/`.
  - Write `preset` from `engrenage init`, except for the `other` project type
  - Start commands without loading the config modules, and load the ESLint engine only when the VS Code sync reads its info rules: hooks that never read the config start in about 0.1s instead of 1.1s
  - Stop shipping `.d.mts` declarations for bin entries

- [`07a0471`](https://github.com/AUAUST/lib-js-engrenage/commit/07a0471c1d914ad19f26ab37e57f25bae7f49606) Thanks [@apademide](https://github.com/apademide)! - - Give every `commands` environment, `bin` included, the `index`, `executable`, `commands` and `actions` roles; a listed role of the same name replaces the layout's
  - Accept `roles` on `bin`
  - Fail `structure --check` on a module beside the command group of its name
  - Check command modules against the `commands` role's default export

- [`738d5e1`](https://github.com/AUAUST/lib-js-engrenage/commit/738d5e1f4becc50af6371119fd4bcd6b78308511) Thanks [@apademide](https://github.com/apademide)! - - Report functions above a cognitive complexity of 20 (`sonarjs/cognitive-complexity`) or longer than 125 lines (`max-lines-per-function`), and modules longer than 300 lines (`max-lines`), blank lines and comments excluded and test files exempt from the line limits, as the `stylistic` conventions `cognitiveComplexity`, `functionLines` and `fileLines`. Upgrade: refactor the reported code, raise the limits, or disable the conventions.
  - Report functions with identical implementations (`sonarjs/no-identical-functions`) as the `stylistic` convention `noIdenticalFunctions`.
  - Add the `format.maxCognitiveComplexity`, `format.maxFunctionLines` and `format.maxFileLines` options.

- [`49c8d22`](https://github.com/AUAUST/lib-js-engrenage/commit/49c8d224c03a163a9eb953682be9c48d491b1d61) Thanks [@apademide](https://github.com/apademide)! - `config.resolve` reads a section by its key (`config.resolve("git")`), typed by the global `EngrenageSections`; extensions declare their keys in `owns.keys`.

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Pass `loadConfig` and the callbacks of `defineEslintConfig`, `defineViteConfig`, `defineTsdownConfig`, `defineVitestConfig` and `definePrettierConfig` a `LoadedConfig` read section by section, instead of the flat config. Upgrade: replace each `config.<key>` with `await config.resolve(<key>Section)`, imported from `@auaust/engrenage` (`sourceSection`, `buildSection`, `gitSection`…); read `src.exports` through `sourceExportsSection`, `typescript.tsconfig.path` through `tsconfigPathSection` and `build.outDir` through `buildOutDirSection`.
  - **Breaking**: Stop validating in `loadConfig` and replace `validateConfig` with `loadValidatedConfig(cwd?, options?)`, which validates once and reports every failing section and unknown top-level key. Upgrade: call `loadValidatedConfig` where the config must be valid.
  - **Breaking**: Limit `@auaust/engrenage/config` to `defineConfig`, `define`, `loadConfig`, `loadValidatedConfig`, `ConfigInput`, `LoadedConfig` and `Resolvable`. Upgrade: rename the `Config` type to `ConfigInput` and the value-or-function helper to `Resolvable`; import `ResolvedAgents`, `ResolvedGit`, `ResolvedGithub`, `ResolvedPrettier` and `ResolvedVscode` from their tool entries and `PackageJson` from `@auaust/engrenage/package`; drop `createContext`, `ResolvedConfig`, `InlineRole`, `sourceTestsVariant` and `distTestsVariant`.
  - **Breaking**: Move `root`, `filesystem` and `configFile` to `config.context` and remove `raw` from `LoadedConfig` and the ESLint convention config. Upgrade: `resolve(...paths)` becomes `config.context.path(...paths)`, `cacheFor(name)` becomes `(await config.resolve(cacheSection)).for(name)`.
  - **Breaking**: Make `createEslintConfig`, `createPrettierConfig`, `createTsdownConfig`, `createViteConfig` and `createVitestConfig` async, taking the `LoadedConfig` first. Upgrade: `await createViteConfig(config, …)`.
  - **Breaking**: Make `formatFile` and every file read, write, glob and process of config loading, `init`, `sync` and the CLI async, and the `gitignore`, `prettierignore` and per-environment `tsconfig.path` fields promise-valued. Upgrade: `await` them.
  - **Breaking**: Reject a config file whose default export is neither an object nor a function returning one. Upgrade: export the config object or its function.
  - Load the config once per project root, shared by the CLI and the definers; `loadConfig.refresh(root)` reloads `engrenage.config.ts`
  - Declare every option's default, shown as `@default` in the generated JSDoc and filled in the loaded config; fail `src.apis` and `inherits` conflicts when their section is read
  - Add the `format` section (`indent`, `indentWidth`, `lineWidth`, `quotes`, `semicolons`, `trailingCommas`, `endOfLine`), defaulting to the former fixed conventions
  - Resolve the `github.workflows` and `tests.dist.tsconfig` defaults in the config, with `ResolvedGithub.workflowsConfigured` and `ResolvedBuild.configuredOutDir` exposing what was set

- [`44efb48`](https://github.com/AUAUST/lib-js-engrenage/commit/44efb4851a0dc5b9f282f8b36915c0c9ce5c9218) Thanks [@apademide](https://github.com/apademide)! - - Breaking: `config.resolve` takes config keys only, and `@auaust/engrenage` no longer exports sections; a section no longer carries a `name`

- [`c4ac9d9`](https://github.com/AUAUST/lib-js-engrenage/commit/c4ac9d91773b7174cc1cb2e6e23b8483773a987b) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Ship effect levels for Node built-ins only; third-party imports such as `typescript`, `eslint` or `c12` are now unranked and never reported. Upgrade: rank the packages you rely on through `structure.effects.modules`

- [`cf67edc`](https://github.com/AUAUST/lib-js-engrenage/commit/cf67edc98a61b7da648af5699aeb149281c2c157) Thanks [@apademide](https://github.com/apademide)! - - Give contributed environments aliases, located entities, generated and discovered files, published or private code (`code`), project-map root files and ESLint scopes (`files.<name>`, `dir.<name>`)
  - Rename the resolved `tooling.files` to `tooling.rootFiles`
  - Keep the directories an environment's `dirs` adjustment prepends or appends out of every other environment's default `dirs`
  - Detect a workspace entry with any extension of a `modules` language, and target the `typescript` language's extensions in ESLint's TypeScript-only import rules

- [`3c87fe1`](https://github.com/AUAUST/lib-js-engrenage/commit/3c87fe1572c5de39eca0fc745d62424c8cf14742) Thanks [@apademide](https://github.com/apademide)! - - Let extensions contribute environments (`environments`) with their level, structure, import grants, tsconfig and owned directories; the project maps, import boundaries and tsconfigs list every active environment in registration order
  - Make `tooling` an import category that only `tests` imports, so `src`, `bin` and `scripts` now fail on importing tooling files
  - Keep the directories an environment owns or lists in `dirs` out of every other environment's default `dirs`
  - Mark the data environment inactive when none of its directories exists
  - Add `input(key)` to the config resolver, reading a key's validated input without resolving it

- [`0c0cee9`](https://github.com/AUAUST/lib-js-engrenage/commit/0c0cee96d18525b400562a37b7387c3ef89a2a43) Thanks [@apademide](https://github.com/apademide)! - - Run `engrenage eslint`, `eslint:fix` and `eslint:suppress` without a cache, which kept type-aware rules passing after imported types changed; pass `--cache` to opt back in
  - Drop the redundant `--no-cache` from the generated `ci:check` script

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Remove `eslint.boundaries` and the `eslint-plugin-boundaries` dependency; `auaust/import-environments`, `auaust/import-tests`, `auaust/import-data`, `auaust/import-workspaces`, `auaust/import-layers` and `auaust/import-surfaces` decide from the structure. Upgrade: drop `eslint.boundaries`, and switch a structure rule off through the ESLint `structure` option (`structure: { importLayers: false }`).
  - **Breaking**: Add `auaust/import-specifiers`, reporting relative specifiers an alias covers, self-imports and paths missing from the structure map, in place of `import-x/no-self-import` and `import-x/no-useless-path-segments`. Upgrade: import through the `#…` aliases.
  - **Breaking**: Forbid tests importing an environment's root file, and check each test variant's imports: `x.test.ts` and `x.test.dist.ts` import public specifiers, `x.test.src.ts` internals. Upgrade: import the public entry, or rename the test `.src`.
  - **Breaking**: Replace `no-default-export`, `no-internal-imports-in-public-tests` and `no-package-imports-in-source-tests` with the structure rules, and `typesDeclarations` with `typeOnlyRoles`. Upgrade: rename those rules in your overrides.
  - **Breaking**: Make a `Convention` declare the `sections` it reads, its `rule` and `delegates` receiving them with the config context, and rename its `presets` option `traits`. Upgrade: declare `sections` and read them instead of the flat config.
  - **Breaking**: Make `Delegate` describe the upstream rule and its options instead of holding the resolved rule. Upgrade: pass the rule's name and options.
  - **Breaking**: Remove `StructureLocation` from `@auaust/engrenage/eslint`. Upgrade: use `Entity`.
  - Add `defineRoleRule`, role rule modules (`roles/<role>/<key>`) receiving the file's `Entity` and its environment's file names
  - Add the `importEffects` convention, following each runtime binding through re-exports to check it against the effect levels
  - Report runtime imports from global type-only roles in `auaust/import-surfaces` and `auaust/import-layers`, whose messages name the broken relation and its fix
  - Lint import boundaries several times faster, leaving `import-x/namespace` to the TypeScript checker on TypeScript files

- [`efd54fe`](https://github.com/AUAUST/lib-js-engrenage/commit/efd54fef79361de1644108895f700449e6b26d41) Thanks [@apademide](https://github.com/apademide)! - - Remove the `@stylistic` ESLint plugin, its dependency and the `StylisticRules` type: Prettier owns layout, so configure or disable `@stylistic/*` rules by registering `@stylistic/eslint-plugin` yourself

- [`6444116`](https://github.com/AUAUST/lib-js-engrenage/commit/6444116275fa53ac89b442c49cdd017dcbc14460) Thanks [@apademide](https://github.com/apademide)! - Add the `extensions` config key, listing extensions to register beside the built-ins, and the `@auaust/engrenage/builtins` entry, listing every built-in extension.

- [`74f0a74`](https://github.com/AUAUST/lib-js-engrenage/commit/74f0a745bf86dc0ef12caa32897d152ae400b3b3) Thanks [@apademide](https://github.com/apademide)! - - Let extensions contribute gate steps (`gate.steps`) to the `fixes`, `checks`, `commands` and `warnings` stages; the built-in steps run only while their extension is active, so the gate runs no ESLint, Prettier, Vitest or jscpd step and no `typecheck` when that tool is not installed
  - Activate the Prettier extension only when Prettier is installed: without it, no formatter is selected, sync leaves `.prettierignore` alone and the `prettier` key is refused

- [`39f0521`](https://github.com/AUAUST/lib-js-engrenage/commit/39f0521f3b5471f0ae28f94cf5f2b6c07a19b215) Thanks [@apademide](https://github.com/apademide)! - - Activate an extension declaring `when: { installed }` only while the project depends on that package; `config.resolve` refuses its keys while it is inactive, and its config input still validates

- [`eb26798`](https://github.com/AUAUST/lib-js-engrenage/commit/eb2679824b65ae07a074f259fb38a6d1861140a2) Thanks [@apademide](https://github.com/apademide)! - - Let extensions contribute languages (`languages`) with their file extensions; import cycles follow every language marked `modules`, and aliases target the `typescript` language's first extension

- [`edeee8c`](https://github.com/AUAUST/lib-js-engrenage/commit/edeee8c3af9e10f51ec128332e694309de05e0ee) Thanks [@apademide](https://github.com/apademide)! - - Add the observing effect level between confined and effectful.
  - Rank external imports by export name using shipped Node and dependency levels and configurable symbol overrides.

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Replace `presets: ["library"]` with `preset: "library"` (at most one) and `traits: { enable, disable }`; the `library` preset bundles the `published` trait, which drives the published `package.json` fields, the library tsconfig, dist-mode tests, the library workflows and the library lint conventions. Upgrade: `presets: ["library"]` becomes `preset: "library"`.
  - **Breaking**: Replace `tests.files` with `tests.location`, `tests.suffix` and `tests.extension`. Upgrade: split the glob into those three options.
  - **Breaking**: Replace `tests.layout` with the boolean `tests.mirror` (default `false`). Upgrade: `layout: "mirror"` becomes `mirror: true`.
  - **Breaking**: Rename `bin.layout` and `scripts.layout` to `tree` (default `commands`: the environment root and every non-role directory are command groups, their modules subcommands named after their file), and `bin.commands` to `bin.entries`. Upgrade: rename the keys.
  - **Breaking**: Replace `build.emptyOutDir` with `build.clean`: `"all"`, `"emitted"` (only the files the previous build emitted) or `false`. Upgrade: `emptyOutDir: true` becomes `clean: "all"`.
  - **Breaking**: Remove the `public` domain option. Upgrade: give each public domain an `entry.ts`.
  - Reject each removed key with a message naming its replacement
  - Add `typescript.verbatimModuleSyntax` (default `true`); `false` is written into the base tsconfig, resolves every role `typeOnly: false` and turns the type import convention off, and a contradicting `compilerOptions.verbatimModuleSyntax` fails
  - Add `setupFiles` to the tests environment, defaulting to the `setup.ts` of the tests root

- [`d16d662`](https://github.com/AUAUST/lib-js-engrenage/commit/d16d662176fb5656fb2ba72a01ca73690f230895) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Replace `parseMajorVersion` with `parseVersion` in `@auaust/engrenage/package`, yielding a `Version` with major, minor and patch. Upgrade: read `parseVersion(specifier)?.major`.
  - Fail `engrenage sync` on a pnpm specifier without a version instead of accepting it as within engrenage's range

- [`6744dd3`](https://github.com/AUAUST/lib-js-engrenage/commit/6744dd305f8db5e27acbe46e6aa6023fe292dfeb) Thanks [@apademide](https://github.com/apademide)! - - Replace `auaust/no-dynamic-import` with `auaust/no-pointless-dynamic-import`, which reports `import()` of a module the file already imports statically
  - Check `import()` in `auaust/import-effects`

- [`1ec3f9a`](https://github.com/AUAUST/lib-js-engrenage/commit/1ec3f9ab069b46914dd0e0a84c5ad0b171112106) Thanks [@apademide](https://github.com/apademide)! - - Keep assigned values beside `=` and `:` in Prettier output: break a destructuring pattern or type annotation first, keep a conditional's test beside the operator, wrap a logical or arithmetic value in parentheses, give a union leading pipes, and let a single value overflow
  - **Breaking:** raise the `prettier` peer range to `^3.9.0`

- [`14e318a`](https://github.com/AUAUST/lib-js-engrenage/commit/14e318a680c00d40c255e21fb0bdbff4c7b40da4) Thanks [@apademide](https://github.com/apademide)! - - Prettier now owns multiline declaration and expression padding, case padding and object brace newlines, through a layout plugin `createPrettierConfig` appends after every other plugin; padding now also follows lines Prettier wraps
  - **Breaking:** removed the `stylistic.paddedMultilineDeclarations`, `stylistic.paddedMultilineExpressions`, `stylistic.paddedCases` and `stylistic.objectCurlyNewline` ESLint toggles

- [`bce74dc`](https://github.com/AUAUST/lib-js-engrenage/commit/bce74dcf651189be5043ec66a39dcfd1735125df) Thanks [@apademide](https://github.com/apademide)! - - **Breaking:** removed the `stylistic.unpaddedSwitches` ESLint toggle; Prettier already strips blank lines at a switch's edges
  - Prettier's `quoteProps` is now `"consistent"`, replacing the `@stylistic/quote-props` ESLint convention; `@stylistic/arrow-parens` is dropped too

- [`52e4dd0`](https://github.com/AUAUST/lib-js-engrenage/commit/52e4dd08b4ced5962511888469afb49fee0156ab) Thanks [@apademide](https://github.com/apademide)! - - Wrap a breaking logical or arithmetic expression in parentheses in Prettier output as a conditional branch, and as an assigned value whose operand breaks, instead of breaking it bare

- [`3c3e5d4`](https://github.com/AUAUST/lib-js-engrenage/commit/3c3e5d403070399aa13ec0b938291a717c31b1f3) Thanks [@apademide](https://github.com/apademide)! - - Prettier now owns statement padding around returns, throws, awaits, yields, breaks, continues, blocks, variable declarations, imports and exports, and the grouping of function overloads, through its layout plugin
  - **Breaking:** removed the `stylistic.paddedReturns`, `stylistic.paddedThrows`, `stylistic.paddedAwaits`, `stylistic.paddedYields`, `stylistic.paddedBreaks`, `stylistic.paddedContinues`, `stylistic.paddedBlocks`, `stylistic.paddedVariableDeclarations`, `stylistic.groupedOverloads`, `imports.paddedImports` and `imports.paddedExports` ESLint toggles

- [`2ebdfc9`](https://github.com/AUAUST/lib-js-engrenage/commit/2ebdfc9b875e15fd220c57aee5426e310a756f4c) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Remove `importRulesSection` from the root entry.
  - State the boundary checks' import grants in project maps.

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Remove `loadConfig`, `loadValidatedConfig`, `LoadedConfig`, `PackageType` and `PublishAccess` from the root entry, which exports the config section values and shared path and sync types. Upgrade: import the loaders from `@auaust/engrenage/config` and `PackageType` and `PublishAccess` from `@auaust/engrenage/package`.
  - **Breaking**: Move `syncBlocks`, `syncFiles` and `syncIgnoreFile` to `@auaust/engrenage/blocks/internals`, `filesIn` to `@auaust/engrenage/filesystem/internals` and `validate` to `@auaust/engrenage/options/internals`, with no stability guarantee. Upgrade: import them from there, or stop depending on them.
  - Derive package entries from the public domains, adding `format`, `package`, `baseline` and `roles`; tools format through the `Formatter` port
  - Add `structure.internals` and `<environment>.domains.<path>.internals`, exposing a domain's `index.ts` under `<subpath>/internals` with no stability guarantee
  - Add `definePrettierConfig` to `@auaust/engrenage/prettier`, mapping the `format` section with the project's plugins and overrides; the default export stays the defaults-only config, and `engrenage init` writes `prettier.config.ts` only for custom rules
  - Build entries to `dist/<specifier>.mjs`, public specifiers unchanged

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Make `@auaust/engrenage` private and `UNLICENSED`, so every install needs an npm account of the `@auaust` organization. Upgrade: complete steps 2–5 of [#199 §Manual steps](https://github.com/AUAUST/lib-js-engrenage/issues/199#manual-steps-outside-the-repository) (read token, GitHub secrets, hand-written workflows, other install environments) before upgrading.
  - **Breaking**: Install with the `NPM_READ_TOKEN` secret in the synced library workflows (`registry-url` on `actions/setup-node`, `NODE_AUTH_TOKEN` on the install step only), publishing staying tokenless OIDC. Upgrade: give every consumer repository `NPM_READ_TOKEN` before its CI runs the upgraded workflows.
  - **Breaking**: Resolve a published project with neither `visibility` nor `publishConfig.access` as `private`. Upgrade: set `visibility: "public"` to keep publishing publicly, and rename unscoped private packages under a scope.
  - **Breaking**: Add the `publishing` sync target, failing `engrenage sync` and `sync --check` on a configuration that could publish a private package publicly: `"private": true` on a published root, a `publishConfig.access` or changesets `access` off the visibility, an unscoped or provenance-enabled private package, or credentials in a project `.npmrc`. Upgrade: fix what it lists.
  - Add the top-level `visibility` option (`public` or `private`), falling back to `publishConfig.access`, then `private`; `engrenage init` asks it and derives the license from it
  - Sync `publishConfig.access` from the visibility at the root and in every workspace of a published project, `"private": true` at the root of an unpublished one, and the changesets `access`
  - Add the `workspaces` option (globs, a package name pattern such as `@scope/app-{dir}`, tsconfig options), syncing `pnpm-workspace.yaml#packages` and each workspace's managed `package.json` keys and `tsconfig.json`, included by tsdown, Vitest, ESLint and the base tsconfig, a workspace importing another only as a declared dependency
  - Test libraries' built package through public specifiers in dist mode, failing on any resolution into the sources; skip the managed `tsconfig.tests.dist.json` without the `published` trait

- [`9ccc700`](https://github.com/AUAUST/lib-js-engrenage/commit/9ccc70059afab12c9ece28216f5e59eea8d98fb2) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Stop generating `#src/*` beside source namespace aliases and root index or entry file aliases such as `#entry`; import through namespace aliases.

- [`fcb7767`](https://github.com/AUAUST/lib-js-engrenage/commit/fcb7767b930a79ed5ff8a4c8e616d2625ca919e7) Thanks [@apademide](https://github.com/apademide)! - - Derive `.gitignore`, `.prettierignore`, ESLint's ignores and `files.generated` from file resources, so a custom `cache.dir` and an extension's uncommitted files are ignored
  - Remove `createProjectIgnores` from `@auaust/engrenage/git`, and `lockfileIgnores`, `eslintIgnores` and `changelogIgnores` from `@auaust/engrenage/prettier/constants`
  - Fail `defineEslintConfig` on an unreadable tsconfig instead of leaving the build output unignored

- [`802855e`](https://github.com/AUAUST/lib-js-engrenage/commit/802855eefe8d54f4715b1e300b286535fa6adb2b) Thanks [@apademide](https://github.com/apademide)! - - Let extensions contribute role presets (`roles`) with the subpath exporting them, their environments and needed traits; `engrenage init` renders the generated config's role imports and lists from them
  - Make role rule modules tool-agnostic `{ tool, rule }` modules, so ESLint applies only `tool: "eslint"` ones; a raw rule module (`{ create }`) is now rejected: wrap it with `defineRoleRule` from `@auaust/engrenage/eslint`
  - Ship the `extension` role preset, carrying its `extension-imports` rule, from `@auaust/engrenage/eslint/roles`, which loads without ESLint

- [`bc36ac8`](https://github.com/AUAUST/lib-js-engrenage/commit/bc36ac8fa0a7791fcce6ac338e3cd673f9b2a33d) Thanks [@apademide](https://github.com/apademide)! - - Build a bin directory's entry from its `executable.ts` instead of its `index.ts`
  - Show every option of a root command in `engrenage help <name>`
  - Stop claiming an ESLint cache in the `eslint` command's description

- [`42f3b8a`](https://github.com/AUAUST/lib-js-engrenage/commit/42f3b8a0c537b79ddcf6d1811b253abb1ba72183) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Remove the `EntryValidator`, `ValidationResult` and `ValidationIssue` types; slot `entry` validators are typed by `StandardSchemaV1` from `@standard-schema/spec`. Upgrade: import `StandardSchemaV1` from `@standard-schema/spec` instead.

- [`9ec9d89`](https://github.com/AUAUST/lib-js-engrenage/commit/9ec9d897097178cbf7a5d7b9226d6aba1476599c) Thanks [@apademide](https://github.com/apademide)! - - Read `.namespace.json` and `.domain.json` beside structure directories as namespace and domain declarations, merged with the config's `structure`; nodes they alone declare resolve with source `metadata`
  - Let a domain's own declaration override only the fields it sets of a matching domain glob

- [`cfb7090`](https://github.com/AUAUST/lib-js-engrenage/commit/cfb70908de0e019feba5716e37bf4ad170390c10) Thanks [@apademide](https://github.com/apademide)! - - Ship JSON Schemas for `.namespace.json` and `.domain.json` under `@auaust/engrenage/schemas/*.json`
  - Map both metadata files to their schemas in `.vscode/settings.json` `json.schemas`

- [`7173743`](https://github.com/AUAUST/lib-js-engrenage/commit/7173743daba8a268ecf0573279822db925829916) Thanks [@apademide](https://github.com/apademide)! - - **Breaking**: Give each environment only the roles it lists in `roles`, built from presets (`src: { roles: [index(), entry(), utils({ nesting: 1 })] }`). Upgrade: add the `roles` of `src`, `tests`, `scripts` and `tooling` to `engrenage.config.ts`, with `entry()` when published; `engrenage init` writes them for new projects.
  - **Breaking**: Make a domain public by its `entry.ts` (the renamable `entry` role), which re-exports the public subset of its `index.ts`; the root package entry is `src/entry.ts`. Upgrade: move each public domain's exports into an `entry.ts`.
  - **Breaking**: Scope ESLint, `prettier:all` and the `tooling` environment to the declared environments instead of `**`, `tooling` defaulting to the root config files and `tooling/`. Upgrade: declare any other directory to keep it checked.
  - Describe the structure per environment (`namespaces`, `domains`, `optOut`, `strictness`), exposed as `structureSection` with its import rules as `importRulesSection`
  - Add the `@auaust/engrenage/roles` entry with `createRolePreset` and the presets `index`, `entry`, `constants`, `declarations`, `types`, `utils`, `errors`, `enums`, `ports`, `adapters`, `fixtures`, `setup`, `schemas`, `components`, `hooks`, `contexts`, `pages` and `styles`, each call overriding any default (nested `roles`, `aliases`, the `constants` and `index` file names)
  - Add the role field `effects` and `structure.effects` (`levels`, `modules`, `fallback`): a ranked module imports at runtime only from roles and modules of its level or purer (`pure`, `confined`, `effectful`); `utils/` is confined and may import other domains' `utils/` through their `index.ts`
  - Add the role field `typeOnly` (on for `types` and `ports`): such modules declare no runtime value and import anything their domain may, type-only
  - Add the role property `rules`: ESLint rule entries applied to the role's own files
  - Add the role options `strict`, `required` and `unique`: only the files nested roles name at the role's root, at least one, at most one file per owning location
  - Classify files at a role's root that a nested role's `file` globs match with that nested role, `file` accepting a callback over the owning location and `fileDescription` for maps
  - Treat a file named like the index file as an ordinary module in a role with `index` off
  - Make `constants` a public role peers and lower layers may import
  - Let `tooling` import `src` like `scripts` does, never `bin`, `scripts`, `data/` or `tests`
  - Add `aliases`, `src.aliases` and `src.bundled`; `engrenage sync aliases` generates `package.json#imports` and the bundled tsconfig `paths`, and `src.bundled` sets the src tsconfig `module` and `moduleResolution`
  - Add `engrenage structure`, printing each directory's classification, each role's effect level and runtime import cycles; `--check` fails on unclassified directories of strict environments, cycles and broken `required` or `unique` roles, type-only imports never counting toward a cycle
  - Fix tests mirror directories read as the role their name matches

- [`001dbcf`](https://github.com/AUAUST/lib-js-engrenage/commit/001dbcf98e4979132d37f9265f84501fb070e5f4) Thanks [@apademide](https://github.com/apademide)! - - Declare each environment's structure as one nested tree under `<environment>.structure`, replacing the flat `namespaces` and `domains` records keyed by path: the root namespace takes `layers`, `relation`, `purpose` and `roles`, and every namespace and domain nests its children under `namespaces` and `domains`, keyed by directory name or, for domains, a one-segment glob
  
    ```ts
    // Before
    src: {
      namespaces: { ".": { layers: ["core", "*"] }, core: { purpose: "Core." } },
      domains: { "core/model": { purpose: "The model." } },
    }
  
    // After
    src: {
      structure: {
        layers: ["core", "*"],
        namespaces: {
          core: { purpose: "Core.", domains: { model: { purpose: "The model." } } },
        },
      },
    }
    ```

- [`aa29d40`](https://github.com/AUAUST/lib-js-engrenage/commit/aa29d4015d6f153b01e208351b1e735cea3d0414) Thanks [@apademide](https://github.com/apademide)! - - Let extensions, built-in or listed, contribute sync targets, run in order of the files they read and produce
  - List the active sync targets in run order, with their flags, in `engrenage sync --help`
  - Reject `changesets` as an `engrenage sync` target when `@changesets/cli` is not installed

- [`98f0c84`](https://github.com/AUAUST/lib-js-engrenage/commit/98f0c84ea4516929b3592033a1114f3752193022) Thanks [@apademide](https://github.com/apademide)! - - Fail tsdown builds on warnings locally too, as CI already did

### Patch Changes

- [`a304cef`](https://github.com/AUAUST/lib-js-engrenage/commit/a304cef5cb530255204291ee8c2fa7a3130deddf) Thanks [@apademide](https://github.com/apademide)! - - Complete walked leaves on the agent's final report
  - Keep walkers inactive between agent events and limit workers, debuggers and consultants to their final report
  - Report from workers and debuggers only once the worktree gate passes

- [`bf131d6`](https://github.com/AUAUST/lib-js-engrenage/commit/bf131d60c3191c3dd8c241b079d781a4c2f37952) Thanks [@apademide](https://github.com/apademide)! - - Isolate Codex task contexts and bound agent coordination, verification and tool output
  - Allow scoped corrections required by project rules without consultant escalation

- [`1c5dfe6`](https://github.com/AUAUST/lib-js-engrenage/commit/1c5dfe675087317b2c76399d514f967635d39dd3) Thanks [@apademide](https://github.com/apademide)! - - Make the analyser record its findings, without being asked, in Resource issues (Material `Report`, `Specification` or `Reference`) and Idea issues, drafted in `.ai/issues/` and published in one flush
  - Fix the planner's field mechanics, which posted single-select values as arrays

- [`68fb234`](https://github.com/AUAUST/lib-js-engrenage/commit/68fb2348b0d5d46905f48c6a998f5d16a2bb9d2d) Thanks [@apademide](https://github.com/apademide)! - - Add the `analysis` AGENTS.md section, on by default: agents read each request as a hypothesis, work out its ideal solution, map it onto the codebase and adopt only the reach their role allows, and weigh dependencies by size, use and maturity instead of avoiding them
  - Add the `discarded-solutions` rule, on by default: agents log each solution they set aside in `.ai/discarded.md`, so recurring ones surface as candidates
  - Add the `analysis` skill and its `analyser` agent, analysing a request or part of the project in depth and reporting its ideal, reach and a recommendation
  - Make planners pause on every costly reach of a request, however it is worded

- [`ace5160`](https://github.com/AUAUST/lib-js-engrenage/commit/ace51600ed1d25527fea18f8cede52792afe49db) Thanks [@apademide](https://github.com/apademide)! - - Add the `agent-friction` rule, on by default: agents log in `.ai/friction.md` each retry, workaround or lookup their tools and workflow cost them, so recurring stumbles surface as fix candidates
  - Make the analyser read the agent-friction log alongside the discarded-solutions log

- [`3b57e13`](https://github.com/AUAUST/lib-js-engrenage/commit/3b57e135e94f6b16fbe9873a75247237d7c0b3ac) Thanks [@apademide](https://github.com/apademide)! - Agents lint by hand only named files, with `--fix`

- [`39f0716`](https://github.com/AUAUST/lib-js-engrenage/commit/39f071673141ff24700690d3f7388c4e36e04440) Thanks [@apademide](https://github.com/apademide)! - - Make agents correct architectural violations only in the code their change rewrites, recording the others as debt markers, discarded solutions or backlog entries

- [`1c5a1e0`](https://github.com/AUAUST/lib-js-engrenage/commit/1c5a1e091d97b825a1e826ce521d55eae7c4f96d) Thanks [@apademide](https://github.com/apademide)! - - Show every option of the `agents` and `pnpm` subcommands in `engrenage help`

- [`27cf1c8`](https://github.com/AUAUST/lib-js-engrenage/commit/27cf1c83c7d559926861c21ef9da97f520419659) Thanks [@apademide](https://github.com/apademide)! - - Treat a `#…` alias import of another domain's public entry as a public entry in the structure lint rules
  - Rank a namespace import of an entry in `auaust/import-effects` by the roles declaring its exports

- [`df7de28`](https://github.com/AUAUST/lib-js-engrenage/commit/df7de2821a64bdd5bcca513ab7748ff1f8d2f1a9) Thanks [@apademide](https://github.com/apademide)! - - Add a `types` barrel mode re-exporting matched modules with `export type * from`
  - Fill `@barrel` blocks of `entry.ts` files as well as `index.ts` ones

- [`9b95888`](https://github.com/AUAUST/lib-js-engrenage/commit/9b958889cd87fa9fd4629a7c03caa2abc0cc5c9d) Thanks [@apademide](https://github.com/apademide)! - - Check every Claude worker and debugger dispatch: the generated hook now runs on all `Agent` calls, since Claude Code never applied its `Agent(worker)` and `Agent(debugger)` filters

- [`2e15974`](https://github.com/AUAUST/lib-js-engrenage/commit/2e1597456adb1530b835ba0f91548741efbe9ad8) Thanks [@apademide](https://github.com/apademide)! - - Kill tool commands' child processes when their run is interrupted

- [`1df13fa`](https://github.com/AUAUST/lib-js-engrenage/commit/1df13fab51251fbd2665aafa7bd2f292de784268) Thanks [@apademide](https://github.com/apademide)! - - Generate Codex workflow roles with inherited models and Complexity effort profiles
  - Sync installed skill invocation policies and workflow dispatch instructions

- [`af06ef9`](https://github.com/AUAUST/lib-js-engrenage/commit/af06ef983fcb80c9adc9885a7ef8e1a5e050bbe1) Thanks [@apademide](https://github.com/apademide)! - - Let `defineCommand` and `defineLazyCommand` take an `extend` loader adding project-dependent arguments and options to a command before it parses or shows its help

- [`fae6fae`](https://github.com/AUAUST/lib-js-engrenage/commit/fae6fae35501e61b4330461f56e22f4d6e3c5f81) Thanks [@apademide](https://github.com/apademide)! - - Reject agent commits whose `Closes` and `Towards` lines are separated by blank lines, through a new `commit-msg` hook

- [`f642b7e`](https://github.com/AUAUST/lib-js-engrenage/commit/f642b7e302eeaf4908bc573a365f589e99e6027e) Thanks [@apademide](https://github.com/apademide)! - - Autofix complex concise arrow bodies into blocks with an explicit `return`

- [`2147ce3`](https://github.com/AUAUST/lib-js-engrenage/commit/2147ce35857846517338123c171229bc9637a387) Thanks [@apademide](https://github.com/apademide)! - - Type `ConfigInput` as the global `EngrenageConfigInput`, generated from the built-in extensions' keys and augmentable by other extensions

- [`40c8579`](https://github.com/AUAUST/lib-js-engrenage/commit/40c8579386334f6c761ded6451f28060f3255050) Thanks [@apademide](https://github.com/apademide)! - - Validate the config input of every registered extension's key in `loadValidatedConfig`
  - List the registered extensions in the error for an unknown config key

- [`92109fa`](https://github.com/AUAUST/lib-js-engrenage/commit/92109faf8081b3630cf66150cdbfa3dd855b48d0) Thanks [@apademide](https://github.com/apademide)! - - Type-check only the plain and `.dist` tests, the setup file and the declarations in the `tests.dist` tsconfig, so `.src` tests no longer bring source into `typecheck:dist`

- [`60f00e2`](https://github.com/AUAUST/lib-js-engrenage/commit/60f00e25f09908ffef562a397d126b14969e0da5) Thanks [@apademide](https://github.com/apademide)! - Drop `import-x/export` and `import-x/default`, which TypeScript already checks

- [`d86a389`](https://github.com/AUAUST/lib-js-engrenage/commit/d86a3897cc684e0f1b68063ef2e838de5f801f52) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage jscpd`, detecting duplicated code in the project's code files outside fixtures and generated files
  - Warn in `engrenage gate` about clones the changed files add, when the project depends on jscpd
  - Add the jscpd init step, installing jscpd as a dev dependency
  - Group the gate's budget warnings under a `budgets` heading

- [`6298d44`](https://github.com/AUAUST/lib-js-engrenage/commit/6298d448d26a771a4bd8b62de9aefb994cb8737b) Thanks [@apademide](https://github.com/apademide)! - - Read ESLint conventions' sections by config key: `Convention.sections` lists `ConfigKey`s, and `defineEslintConfig` no longer loads the Git tool

- [`c5cf3d6`](https://github.com/AUAUST/lib-js-engrenage/commit/c5cf3d6d53e95d5ed447f2bd4790c8a47d1d3dac) Thanks [@apademide](https://github.com/apademide)! - - Apply nested `.gitignore` files to `engrenage eslint`, each scoped to its own directory as Git does

- [`7dd8c3a`](https://github.com/AUAUST/lib-js-engrenage/commit/7dd8c3a340b9f2cad71ee06939240fbdf1a5063b) Thanks [@apademide](https://github.com/apademide)! - - Stop `auaust/no-unnecessary-type-parameters` from reporting type parameters that reach an inferred return type through `NoInfer`

- [`7b9b600`](https://github.com/AUAUST/lib-js-engrenage/commit/7b9b600846d236af9fbd449d8398a274386cc29b) Thanks [@apademide](https://github.com/apademide)! - - Report `return undefined;` once in functions typed `void` or `undefined`, through `auaust/no-useless-undefined` only

- [`73762b4`](https://github.com/AUAUST/lib-js-engrenage/commit/73762b46d4d89d9abbd74ea47f53c1ba74db0588) Thanks [@apademide](https://github.com/apademide)! - - Refuse a config key whose extension's `requires` are unmet, naming the unmet requirement
  - Fail only the file resources of an extension with unmet `requires`, instead of every resource
  - Pick up the file resources of a tool once a staged `package.json` adds its package

- [`aade1dd`](https://github.com/AUAUST/lib-js-engrenage/commit/aade1dddf3146de92535fbf02dfaf0962c98b732) Thanks [@apademide](https://github.com/apademide)! - - Reject a malformed listed extension or slot entry when the config loads, naming its path, instead of failing later on first read

- [`e0a19cb`](https://github.com/AUAUST/lib-js-engrenage/commit/e0a19cb9a523195178a02b329cbfd183cc7d555c) Thanks [@apademide](https://github.com/apademide)! - - Add file resources: extensions declare the files they own under `owns.files`, located through the `resources` config key, and open them to other extensions' `owns.parts`

- [`5845ba7`](https://github.com/AUAUST/lib-js-engrenage/commit/5845ba79cfb9b6927fdb62103ac07fe942568fb4) Thanks [@apademide](https://github.com/apademide)! - Gate commands run alongside the built-in checks.

- [`24b8c69`](https://github.com/AUAUST/lib-js-engrenage/commit/24b8c69dbeed49a6c850520cf9aa1088c672504c) Thanks [@apademide](https://github.com/apademide)! - - Run the changed domains' tests in the agent gate instead of every related test, when the tests mirror the source

- [`36e43b4`](https://github.com/AUAUST/lib-js-engrenage/commit/36e43b4e6a5d34ab5e4d113ba790d870e89e56fb) Thanks [@apademide](https://github.com/apademide)! - - Make gates in one worktree wait for each other
  - Reuse an unchanged stop pass at commit
  - Fail a gate whose files change while it verifies them

- [`8ae0bb8`](https://github.com/AUAUST/lib-js-engrenage/commit/8ae0bb817947bac8b62c1ee3f75d1f2c6294c6aa) Thanks [@apademide](https://github.com/apademide)! - - Count issues closed by a local `Closes` commit as closed in `engrenage issues check` and the dispatch hook
  - Report sub-issues and blocking issues as open, closed by a local commit or closed on GitHub, and list the local commits `Towards` the checked issue
  - Brief walked workers with the commits `Towards` their issue, and read local closes from `engrenage issues check`

- [`3ca8560`](https://github.com/AUAUST/lib-js-engrenage/commit/3ca85605deb79036a3c75536c3dbac7106d2537a) Thanks [@apademide](https://github.com/apademide)! - - List an issue's open sub-issues to walk first in `engrenage issues check`, apart from the issue's own findings
  - Let walkers walk open sub-issues while handling their parent's own findings
  - Remove repeated rules from the walking, implementation, debugging and planning skills

- [`917510c`](https://github.com/AUAUST/lib-js-engrenage/commit/917510cea0e40f0bb84bdd86aa12eb7a50e577bc) Thanks [@apademide](https://github.com/apademide)! - - Protect local files from commit additions and modifications while allowing deletions.
  - Run the local-file safeguard for human commits through Lefthook.

- [`28b0779`](https://github.com/AUAUST/lib-js-engrenage/commit/28b0779fef525cd53a4fe327db8805f3c8ce3584) Thanks [@apademide](https://github.com/apademide)! - - Expand inline object values of `auaust/object-curly-newline` when a sibling property value needs newlines

- [`a4f6c92`](https://github.com/AUAUST/lib-js-engrenage/commit/a4f6c92392ac8521a66f9437d19a58b074c06fdd) Thanks [@apademide](https://github.com/apademide)! - - Surround standalone and assigned awaits with blank lines.
  - Surround break, continue and yield statements with blank lines.

- [`344847d`](https://github.com/AUAUST/lib-js-engrenage/commit/344847de07cca5054dd961a1c2f0c149a995f975) Thanks [@apademide](https://github.com/apademide)! - - Match statements by attribute instead of subtree search in the concise-arrow convention, cutting its selector cost

- [`6bc2f57`](https://github.com/AUAUST/lib-js-engrenage/commit/6bc2f579fc42f44a4b991333d5308fc2a3d95078) Thanks [@apademide](https://github.com/apademide)! - Planners place checkpoints only between groups of Steps

- [`c9defe1`](https://github.com/AUAUST/lib-js-engrenage/commit/c9defe1194068a6c912a2cc4f799a502a3f1cb88) Thanks [@apademide](https://github.com/apademide)! - - Add missing shared pnpm workspace settings on `engrenage sync`, keeping project entries and explicit denials

- [`d2b3503`](https://github.com/AUAUST/lib-js-engrenage/commit/d2b35037d410bfe24e14175c97d476b44770f059) Thanks [@apademide](https://github.com/apademide)! - - Format the workspaces and the files engrenage owns with `prettier:all`, beside the declared environments

- [`2075058`](https://github.com/AUAUST/lib-js-engrenage/commit/2075058eaa36c30e8449bf76a7df76ba91f37c22) Thanks [@apademide](https://github.com/apademide)! - - Add the `prettier.plugins` slot: extensions contribute Prettier plugins, loaded into every Prettier configuration engrenage builds, with options for the files each plugin covers

- [`36e7227`](https://github.com/AUAUST/lib-js-engrenage/commit/36e72278ff12330fdd1c32fc58502793cfa76578) Thanks [@apademide](https://github.com/apademide)! - - Consolidate role contracts and effect levels in the project map overview.
  - Include root tooling files in map selectors and omit empty environment maps.

- [`8dc1dd9`](https://github.com/AUAUST/lib-js-engrenage/commit/8dc1dd92111b811eaf0fbe762415a1558580269c) Thanks [@apademide](https://github.com/apademide)! - - Check worker and debugger dispatch readiness in Claude and Codex
  - Return verification failures through both runtimes and clean passing stop state
  - Diagnose local agent configuration and unresolved runtime trust

- [`73e0257`](https://github.com/AUAUST/lib-js-engrenage/commit/73e0257739206c18afc0910a89e891267153ddad) Thanks [@apademide](https://github.com/apademide)! - `shopify-app` preset: `extensions/*` workspaces with Preact and Polaris types, Shopify host files left unformatted

- [`dadb727`](https://github.com/AUAUST/lib-js-engrenage/commit/dadb727442ccd013aaf611c9fbe1bf3f8d1f7c89) Thanks [@apademide](https://github.com/apademide)! - `shopify-theme` preset: Liquid formatted through `@shopify/prettier-plugin-liquid`, Vite's output in `assets/` ignored

- [`56349e8`](https://github.com/AUAUST/lib-js-engrenage/commit/56349e80db785107583f936cd42c56c938200d1b) Thanks [@apademide](https://github.com/apademide)! - - Warn on each domain without a purpose in `engrenage structure`.

- [`7407541`](https://github.com/AUAUST/lib-js-engrenage/commit/7407541e2121f2ce223da1a259a5c04e5140080a) Thanks [@apademide](https://github.com/apademide)! - - Enable `incremental` in the synced environment tsconfigs, so `engrenage typecheck` reuses its previous build

- [`0d6666e`](https://github.com/AUAUST/lib-js-engrenage/commit/0d6666e6833fb7f6448b80f44140be0de199ada6) Thanks [@apademide](https://github.com/apademide)! - - Pass `engrenage typecheck` when every environment sets `check: false`, instead of failing

- [`950972f`](https://github.com/AUAUST/lib-js-engrenage/commit/950972fc651df85efadce09b07d03e2b556d904d) Thanks [@apademide](https://github.com/apademide)! - - Keep a project's own entries in VS Code setting arrays sync writes, such as `eslint.rules.customizations`

- [`7cf641e`](https://github.com/AUAUST/lib-js-engrenage/commit/7cf641e4ca83e5d79b294db172191b109e95f7c7) Thanks [@apademide](https://github.com/apademide)! - - Make VS Code propose non-relative import paths, such as the `#…` aliases, instead of relative ones

- [`99d75cf`](https://github.com/AUAUST/lib-js-engrenage/commit/99d75cfb32e138a8d07d1fcddc3a76e01251a724) Thanks [@apademide](https://github.com/apademide)! - - Report and fix concise arrow bodies that do not stay on the line of their `=>` in `auaust/no-complex-concise-arrows`

## 0.7.0

### Minor Changes

- [`8a466b4`](https://github.com/AUAUST/lib-js-engrenage/commit/8a466b48d7728f055a8d847ce54cab5ac55ace29) Thanks [@apademide](https://github.com/apademide)! - - **Breaking:** baseline environments type built-ins from TypeScript ES libs selected from the snapshot, written to `lib`, instead of `noLib` and `typescript-baseline-lib`
  - **Breaking:** `<env>.tsconfig.lib` is accepted for a baseline environment and replaces or adjusts the selected libs (`esnext.*` libs are added through `append`)
  - **Breaking:** `typescript-baseline-lib` is no longer a peer dependency nor added by `engrenage init`; projects can remove it from their `devDependencies`
  - **Breaking:** a `src.apis` library group whose lib is already selected is left out of `types` with a warning

- [`eb175e0`](https://github.com/AUAUST/lib-js-engrenage/commit/eb175e05d49173989cc8e8ea4d7a0624260d1c1a) Thanks [@apademide](https://github.com/apademide)! - - Add the `disposable` and `float16` groups to `src.apis`: they type `Symbol.dispose`, `Disposable`, `Float16Array` and `Math.f16round` in a library's own source, which are not Baseline widely available, while a consumer still resolves them from its own lib only

- [`441d7f6`](https://github.com/AUAUST/lib-js-engrenage/commit/441d7f604cb9b9c8adc87dbaaccf47df1ab728f7) Thanks [@apademide](https://github.com/apademide)! - - Document every option of the `Config` interface with where its value is used, its default and what unsetting it does, generated from the config schema by `pnpm support codegen config`

- [`e6af4b7`](https://github.com/AUAUST/lib-js-engrenage/commit/e6af4b7ae9de41b6ef9020d4bdc0d223afc3e9f0) Thanks [@apademide](https://github.com/apademide)! - - Make library entries import each other through the package's own name, so namespaces, module state and classes keep one identity across entries (`entry-self-references` tsdown plugin, switched off with `plugins: { "entry-self-references": false }`)

- [`b38f39a`](https://github.com/AUAUST/lib-js-engrenage/commit/b38f39a1007589747d749de86498726661f3fb88) Thanks [@apademide](https://github.com/apademide)! - - Type and validate `src.apis` against the known API groups, with completion in editors and an expected-values error for an unknown group

- [`1c77c50`](https://github.com/AUAUST/lib-js-engrenage/commit/1c77c5021c6d5c1f00395db4f212dd8600d66958) Thanks [@apademide](https://github.com/apademide)! - - Report `return undefined;` in functions with a return type annotation, with a fix to `return;`, through the new `auaust/no-return-undefined` rule

- [`edaac3c`](https://github.com/AUAUST/lib-js-engrenage/commit/edaac3ca7abbd9352546be4cf8ff61746c734277) Thanks [@apademide](https://github.com/apademide)! - - Move engrenage's pnpm range to pnpm 12: `engrenage sync` warns about projects on pnpm 11, and `engrenage pnpm upgrade` moves them to pnpm 12

- [`1061635`](https://github.com/AUAUST/lib-js-engrenage/commit/1061635ff7fd94012da4f61a96afa1d19878c626) Thanks [@apademide](https://github.com/apademide)! - - Compare the pnpm of a project with engrenage's declared pnpm range instead of its major, warning below and above it
  - Make `engrenage pnpm upgrade` write the highest pnpm within engrenage's range, warn instead of failing for a newer pnpm, and ask before moving it back into the range (`--yes` accepts)
  - Make `engrenage init` declare the highest pnpm within engrenage's range when the project declares none

- [`0a62dd4`](https://github.com/AUAUST/lib-js-engrenage/commit/0a62dd434ddbb7655a47b7ade69c1a8535e05b36) Thanks [@apademide](https://github.com/apademide)! - - Warn during `engrenage sync` about a missing pnpm declaration, a pnpm major other than engrenage's, a legacy `packageManager` field and an obsolete `only-allow` preinstall script, without ever failing the check
  - Add `engrenage pnpm upgrade`, which moves the project to the latest pnpm within engrenage's major, removes the obsolete fields and re-pins the lockfile

- [`8e04855`](https://github.com/AUAUST/lib-js-engrenage/commit/8e04855ce55dfac196539a8eeb5104f6bc94f79e) Thanks [@apademide](https://github.com/apademide)! - - Warn about an empty `undefined` guard followed by a single valued return, with a fix wrapping the return in the negated check, through the new type-aware `auaust/prefer-valued-return` rule, skipped under `noImplicitReturns`

- [`0180ad9`](https://github.com/AUAUST/lib-js-engrenage/commit/0180ad96e534f4ba42e59e91cf413dfb6e824da6) Thanks [@apademide](https://github.com/apademide)! - - Print command failures as a message with its causes, and the stack trace only in debug mode
  - Add the `debug` option, the `--debug` flag and the `ENGRENAGE_DEBUG` environment variable to enable debug mode

- [`8aacb42`](https://github.com/AUAUST/lib-js-engrenage/commit/8aacb42465133d81d419bfefef8d9eb6184eb850) Thanks [@apademide](https://github.com/apademide)! - - Add the `plugins` option to `defineTsdownConfig` to turn built-in tsdown plugins off by name
  - Rename the empty-namespace plugins to `engrenage:empty-namespaces:find` and `engrenage:empty-namespaces:declare`

- [`e9e7a07`](https://github.com/AUAUST/lib-js-engrenage/commit/e9e7a07e72bf96f012e94dd15080b43d100c8042) Thanks [@apademide](https://github.com/apademide)! - - `createOutDirGuard` takes the plugin name as its first argument: `createOutDirGuard(name, { packageName, outDir })`
  - Add `outDirGuard` and `pluginPrefix` to `@auaust/engrenage/vitest/constants`

### Patch Changes

- [`5b12588`](https://github.com/AUAUST/lib-js-engrenage/commit/5b1258882dae3eabe74bb70ff0d470e9893d9c04) Thanks [@apademide](https://github.com/apademide)! - - Remove `noLib`, a `null` `lib` and the baseline and API `types` from a tsconfig whose environment has no baseline runtime

- [`17b7bb8`](https://github.com/AUAUST/lib-js-engrenage/commit/17b7bb84f810c201292e9f6d23e3dbb34a3a9e09) Thanks [@apademide](https://github.com/apademide)! - - Replace a stale `lib: null` of a baseline tsconfig with the selected libs

- [`63e39a6`](https://github.com/AUAUST/lib-js-engrenage/commit/63e39a69761b10e3ab00500b2d08d4a185282894) Thanks [@apademide](https://github.com/apademide)! - - Allow computed member access on namespace imports in `import-x/namespace`

- [`6b3cf5f`](https://github.com/AUAUST/lib-js-engrenage/commit/6b3cf5f7a6756ebe24556ca49c385fec8df35eb3) Thanks [@apademide](https://github.com/apademide)! - - Make `src.baseline` optional: without it, sync warns and leaves the baseline libraries, types and build target out
  - Reject `src.apis` without `src.baseline`

- [`811b633`](https://github.com/AUAUST/lib-js-engrenage/commit/811b633841136921cb762333b4483f5b52acef2e) Thanks [@apademide](https://github.com/apademide)! - - Warn about an unresolvable agent `@reference` and leave its block untouched instead of failing init and sync
  - Let a `syncBlocks` filler return `undefined` to keep its block as it is

## 0.6.0

### Minor Changes

- [`6b9d0a9`](https://github.com/AUAUST/lib-js-engrenage/commit/6b9d0a9226f018ce135168342d8f3421d06020dd) Thanks [@apademide](https://github.com/apademide)! - - Add the `agents.attribution` option: `false` hides Claude Code's commit and pull request attribution in `.claude/settings.json` and syncs a `no-attribution` rule, `true` drops engrenage's hiding value and syncs an `attribution` rule, and leaving it unset touches neither
  - Write `attribution: false` into the config `engrenage init` generates

### Patch Changes

- [`1c327b8`](https://github.com/AUAUST/lib-js-engrenage/commit/1c327b8400a5e192f21e80edeb28d26221b24f85) Thanks [@apademide](https://github.com/apademide)! - - Allow only directive, `@debt`, project-defined documentation and user-requested comments in the implementation section, turning any other comment the code seems to need into a `@debt` marker
  - Let debt markers be added within the task that notices them, files only read included, and scope the debugger's debt marking to what it notices while diagnosing

- [`ae9e0ca`](https://github.com/AUAUST/lib-js-engrenage/commit/ae9e0ca326629221b53b8a14f174eed8daacb016) Thanks [@apademide](https://github.com/apademide)! - - Add a default `git` agent rule: no push by default, commit only to separate several tasks and otherwise suggest the message, `<type>: <summary>` subjects from a table of commit types whose summary is the label recalling the main change, a body of only one `Closes` or `Towards` line per issue, GitHub writes only in AUAUST repositories
  - Drop the repeated "leave changes uncommitted" lines from the skills and the GitHub line from the implementation section, now carried by the `git` rule

- [`b4dd1cc`](https://github.com/AUAUST/lib-js-engrenage/commit/b4dd1ccab4232a6c265e192eccf517db93da713d) Thanks [@apademide](https://github.com/apademide)! - - Give the instruction-maintenance section a "Writing instructions" group: rules in the writer's own words, correct by precise application rather than by listed cases, one imperative rule per sentence, the lightest structure that fits, merged with overlapping rules, applied wherever agent instructions are drafted, issues and backlog entries included

- [`9b47329`](https://github.com/AUAUST/lib-js-engrenage/commit/9b473290dc212d6e830efa8832eef0e7bb1ffe22) Thanks [@apademide](https://github.com/apademide)! - - Make the planner and backlogger investigate every question and keep under **Questions** only what investigation cannot settle, with findings and candidate answers
  - Remove or reduce a backlog or debt backlog entry in the same run once an issue tracks its work, with one rule in the planning, backlog and debugging skills
  - List issue prerequisites as issue numbers only, and plan future instruction changes as intent, constraints and target file

- [`5a08b6a`](https://github.com/AUAUST/lib-js-engrenage/commit/5a08b6a47ac76f0ee3038aaad72a41d5dfaf1ea7) Thanks [@apademide](https://github.com/apademide)! - - Turn the decision-protocol section into a table of situations and actions, with one complete definition of a real choice
  - Stop on requests only when they contradict the rules or add architectural debt, and mark any other debt instead
  - Move the generated-files rule from the TypeScript section to the implementation section, and drop the repository-specific test location from the verification section
  - List the code-style rules ESLint does not fix one per item, and state the sibling-statement spacing rule without examples
  - Point the planner to the worker skill instead of restating how workers resolve questions

- [`d047120`](https://github.com/AUAUST/lib-js-engrenage/commit/d047120d0a568def3c1614a962eb5ec71a88d723) Thanks [@apademide](https://github.com/apademide)! - - Report unknown config keys as `Unknown key "<key>"` instead of valibot's `Invalid key: Expected never`, so options removed or renamed since an earlier version (such as the `code` group, moved to the environments in 0.5.0) read as such

## 0.5.0

### Minor Changes

- [`b28cdce`](https://github.com/AUAUST/lib-js-engrenage/commit/b28cdce2ad47beb63bf8f5e759dbd30062c9be86) Thanks [@apademide](https://github.com/apademide)! - - Make `engrenage sync agents` maintain the frontmatter keys engrenage generates in skills, agents and rules (`name`, `description`, `model`, `disable-model-invocation`, `disallowedTools`, `paths`): it overwrites them, adds missing ones and removes those the source no longer produces, and `sync --check` reports the drift. Keys engrenage does not generate are never touched
  - Add the `# @preserve <key>,<key>` YAML comment in a generated file's frontmatter to keep the listed keys as they are

- [`ed7fedf`](https://github.com/AUAUST/lib-js-engrenage/commit/ed7fedfd712a9e9e2e29287953499cbd4cfba901) Thanks [@apademide](https://github.com/apademide)! - - Generate the `src.apis` declaration groups from the `lib.dom.d.ts` of TypeScript with `pnpm support codegen apis`, instead of shipping hand-written copies; `--check` runs in CI
  - `timers` gains `setInterval` and `clearInterval`, `crypto` gains `randomUUID` and `subtle`, and `performance` gains the full `Performance` interface
  - Add the `console`, `url`, `encoding`, `events`, `abort`, `exceptions`, `microtasks`, `streams`, `compression` and `blob` groups
  - Declarations shared by several groups are emitted once in `apis/shared/common.d.ts`, which the group files reference, so any combination of groups type-checks without `skipLibCheck`
  - Timer handles are now typed `number`, the DOM signature

- [`c1d7c27`](https://github.com/AUAUST/lib-js-engrenage/commit/c1d7c27798873d9ec3d2993218ffaba1efc77687) Thanks [@apademide](https://github.com/apademide)! - - Add the `backlog-handling` skill and its Claude Code `backlogger` agent, which bring backlog entries up to date and file the ones ready for action as issues in AUAUST repositories; backlog setup installs it, and existing projects run `engrenage agents skills add backlog-handling`
  - Remove backlog entries once a GitHub issue tracks their work, in the backlog template

- [`2d44c59`](https://github.com/AUAUST/lib-js-engrenage/commit/2d44c59938de5637fbd2e16d7eddc417e0f9dc35) Thanks [@apademide](https://github.com/apademide)! - Add the `debt-harvesting` skill and `banker` agent, which harvest `@debt` markers into `.ai/debt.md`; the backlogger takes entries from it.

- [`e62fdc4`](https://github.com/AUAUST/lib-js-engrenage/commit/e62fdc4bdb517845f6f65b40103ba42317d41b0d) Thanks [@apademide](https://github.com/apademide)! - - **Breaking:** derive the JavaScript built-in types of a baseline `src` from the consumer-installed `typescript-baseline-lib`: `noLib: true`, no `lib`, `typescript-baseline-lib/year/<Y>` first in `types` and `target: "ESNext"`, with `Y` the last Baseline year entirely widely available at the `src.baseline` snapshot
  - **Breaking:** remove the `tsconfig/baseline/*.json` and `tsconfig/node/*.json` presets; Node environments get `lib` and `target` `ESNext`, with the Node surface from the installed `@types/node`
  - **Breaking:** require `src.baseline` (or `src.node`) when the `src` environment is active and reject `<env>.tsconfig.lib` on baseline runtimes; `engrenage init` writes the current month
  - **Breaking:** make `typescript-baseline-lib`, `baseline-browser-mapping` and `node-releases` peer dependencies, installed by `engrenage init`
  - Validate Node majors against `node-releases` instead of the removed preset files

- [`09e6a47`](https://github.com/AUAUST/lib-js-engrenage/commit/09e6a4711d3622164c76f5f41dc05515ba2567f4) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage debt [--json]`, which lists the `@debt` markers of the project through the `debt-markers` lint rule, whose new `list` option reports well-formed markers instead of malformed ones

- [`f33d5e8`](https://github.com/AUAUST/lib-js-engrenage/commit/f33d5e8ebc4d385dbbf1a4f6aa82a7bb1d58b2a1) Thanks [@apademide](https://github.com/apademide)! - - Add the default `debt-markers` agent rule, which tells coding agents to mark technical debt with `@debt` comments in the code they change; existing projects run `engrenage agents rules add debt-markers`

- [`065374a`](https://github.com/AUAUST/lib-js-engrenage/commit/065374a776d1e87bea8f59158c485678c23df0b3) Thanks [@apademide](https://github.com/apademide)! - - Add the `debugging` skill and its Claude Code `debugger` agent, on Opus, which investigates problems, fixes them at their root when the fix is contained and otherwise writes the fix into a GitHub issue for a worker; run `engrenage agents skills add debugging` in existing projects
  - The `worker` agent is routed only to issues whose fix or steps are already written, and stops on an issue with no Steps

- [`9a73416`](https://github.com/AUAUST/lib-js-engrenage/commit/9a7341654da9bc3fe166971412da94901c55081a) Thanks [@apademide](https://github.com/apademide)! - - Add `runtime.node`, `bin.node`, `src.baseline` and `src.node` options, resolved into a `runtime` per environment with the browser and Node minimums derived from the baseline snapshot
  - Write the newest baseline snapshot as `src.baseline` in the `engrenage.config.ts` created by `engrenage init`

- [`6663774`](https://github.com/AUAUST/lib-js-engrenage/commit/66637746e031065269e8b324cd9253cda5798ce5) Thanks [@apademide](https://github.com/apademide)! - - Add `src.exports`, `bin.commands` and the `data` environment with its `data.exports` to declare what each environment exposes, resolved into `config.src.exports`, `config.bin.commands` and `config.data`; without `src.exports` and `bin.commands`, entries still come from the tsconfig `paths` and the `bin.dirs` files
  - Fail the tsdown build when `src` and `data.exports` expose the same subpath
  - Move the tsdown `customExports` option to `data.exports` in the engrenage config

- [`6d0c519`](https://github.com/AUAUST/lib-js-engrenage/commit/6d0c519704a0e0b292906800a9d2b922d41bc600) Thanks [@apademide](https://github.com/apademide)! - - Create the base `tsconfig.json` in `engrenage sync` when it is missing
  - Stop `engrenage init` from writing tsconfig files; it creates `src/index.ts` for a new library and leaves the tsconfigs to sync

- [`1704d15`](https://github.com/AUAUST/lib-js-engrenage/commit/1704d157d7ee6825c38e0c1a6585b719afaaae16) Thanks [@apademide](https://github.com/apademide)! - - Replace the `source`, `test`, `bin`, `scripts` and `code` config groups with the `src`, `tests`, `bin`, `scripts` and `tooling` environments, each resolved into `config.src`, `config.tests`, `config.bin`, `config.scripts` and `config.tooling` with its `active` state, and add `config.files` aggregating their `generated`, `discovered`, `fixtures`, `published` and `private` globs
  - Move `source` to `src`, `test` to `tests`, `test.fixtureFiles` to `tests.fixtures`, `code.files` to `typescript.files`, `code.configFiles` to `tooling.files`, and `code.generatedFiles` and `code.discoveredFiles` to the `generated` and `discovered` lists of each environment, relative to its `dirs`
  - Add `defines` to the `src`, `tests`, `bin` and `scripts` environments, and accept `false` to disable any environment
  - Accept list options for the dirs and globs of every environment and for `typescript.files`
  - Rename the ESLint scope references `files.source` and `dir.source` to `files.src` and `dir.src`, and `files.config` to `files.tooling`

- [`4a9d962`](https://github.com/AUAUST/lib-js-engrenage/commit/4a9d962e0ebbf9c44a895fd945b47273908d104c) Thanks [@apademide](https://github.com/apademide)! - - Add the `ListOption`, `ListAdjustment` and `ManagedListOption` config types: a list replaces its default, adjusts it with `prepend`, `append` and `exclude`, resets it with `true`, or leaves it unmanaged with `false` where that differs from an empty list

- [`a0ace29`](https://github.com/AUAUST/lib-js-engrenage/commit/a0ace29175a228eed4d020ee1be1518df64ca832) Thanks [@apademide](https://github.com/apademide)! - - Add the `tsconfig` target to `engrenage sync`: it writes only the fields engrenage manages into the base and each owned environment tsconfig, leaves `false` lists and `unmanaged` scalars alone, applies `compilerOptions` as given and creates the tsconfig of every active environment

- [`8755756`](https://github.com/AUAUST/lib-js-engrenage/commit/87557566dff10a3b34b0a9cf39adadbed614abc8) Thanks [@apademide](https://github.com/apademide)! - - Write `devEngines.runtime`, and for the library preset `engines.node`, `bin` and `files`, on `engrenage sync` from the config (new `package` sync target). `devEngines.runtime` pins `runtime.node` with `onFail: "error"`, so CI runs the chosen Node major.

- [`53ca499`](https://github.com/AUAUST/lib-js-engrenage/commit/53ca49957f417842618aaac5bb7def85976ad6cf) Thanks [@apademide](https://github.com/apademide)! - - Replace the `scratchpad` agent rule with the `scratchpad` skill and its Claude Code `scratcher` agent, which triage scratchpad notes into the backlog strictly locally; delete `.claude/rules/scratchpad.md` and run `engrenage agents skills add scratchpad` in existing projects
  - Drop the scratchpad routing line from the `backlog` section
  - Restrict GitHub writes to AUAUST repositories in the `implementation` section

- [`237bf0d`](https://github.com/AUAUST/lib-js-engrenage/commit/237bf0ddcd2a8c49986397f96a238a7a15c72529) Thanks [@apademide](https://github.com/apademide)! - - Add the `tests.json`, `node/24.json` and `baseline/2026-10.json` tsconfig presets, and extend `tests.json` from `library.dist.json`
  - Remove `target` from `base.json`, and set `types: []` and `exactOptionalPropertyTypes` in `library.json`
  - Extend the newest baseline snapshot in the tsconfig of new libraries
  - Pin `typescript` to an exact version in new projects
  - Typecheck every referenced project when the tsconfig has references
  - Declare the namespace of empty module entries in bundled declarations
  - Add `cache.dir` and `config.cacheFor(packageName)` to place every tool cache under one root, removing the eslint `defaultCacheLocation` constant
  - Require a blank line before a `throw` that follows other statements
  - Ignore `AGENTS.override.md` in the project block of the synced `.prettierignore` when Codex is a preferred agent
  - Require Node 24 to install engrenage
  - Define the precedence of scoped rules, task references and tool configuration in the shared instructions
  - Remove the migration of `.claude/backlog.md`

- [`0c69500`](https://github.com/AUAUST/lib-js-engrenage/commit/0c69500a4f6b5b414939ee60d5a257afbd8c625f) Thanks [@apademide](https://github.com/apademide)! - - Generate the `extends` of every managed tsconfig in `engrenage sync`: the base extends the engrenage `library.json` or `base.json`, environments extend the base and the `tests.dist` variant extends the tests tsconfig, each as a path relative to its own directory

- [`a4e42d1`](https://github.com/AUAUST/lib-js-engrenage/commit/a4e42d18064b463bd35126fc679042dda4c93ca0) Thanks [@apademide](https://github.com/apademide)! - - Derive the `include` of each environment tsconfig from its `dirs`, the environments inheriting it and the env file when it defines, expanding brace patterns that tsconfig globs do not support
  - Exclude the `tests.fixtures` from the tests tsconfigs
  - Add the `tsconfig.exclude` managed list option to every environment

- [`dc01af7`](https://github.com/AUAUST/lib-js-engrenage/commit/dc01af7000820a228df5e45201c29cf2c8e333fa) Thanks [@apademide](https://github.com/apademide)! - - Turn `typescript.tsconfig` into a group (`path`, `extends`, `compilerOptions`, `unmanaged`) and move `typescript.distTsconfig` to `tests.dist.tsconfig.path`, defaulting to `tsconfig.tests.dist.json`
  - Add a `tsconfig` group (`path`, `inherits`, `extends`, `include`, `lib`, `types`, `compilerOptions`, `unmanaged`, `check`) to the `src`, `tests`, `bin`, `scripts` and `tooling` environments and to `tests.dist`, resolved into `config.<environment>.tsconfig` with its owner, following `inherits` and failing on cycles and conflicting options
  - Warn when the base tsconfig is not named `tsconfig.json`

- [`967696c`](https://github.com/AUAUST/lib-js-engrenage/commit/967696c7179c28e597159cf9e0b283523617a4a0) Thanks [@apademide](https://github.com/apademide)! - - Write `build.outDir` into the `src` tsconfig's `compilerOptions.outDir` on `engrenage sync` when it differs from the `outDir` the tsconfig inherits, so `tsc` and editors build into the same directory as tsdown and Vitest

- [`6d5b092`](https://github.com/AUAUST/lib-js-engrenage/commit/6d5b092bca589294dc91686c814f740c31fda58b) Thanks [@apademide](https://github.com/apademide)! - - Generate the package-name `paths` of the base tsconfig from `src.exports`, leaving every other alias untouched
  - Write `paths: {}` in the `tests.dist` tsconfig so Node resolves the package through its `exports`

- [`3f6734c`](https://github.com/AUAUST/lib-js-engrenage/commit/3f6734cff9bf9e8a2786f73c29a7c1ee0aff274b) Thanks [@apademide](https://github.com/apademide)! - - Write `compilerOptions.target`, `lib` and `types` of each environment tsconfig on `engrenage sync` from the environment's runtime: a baseline snapshot gives its target and libs with no types, a Node major gives its target, libs and `node` types. `lib` and `types` accept list adjustments, and `compilerOptions.target` overrides the target

- [`fa6f0e7`](https://github.com/AUAUST/lib-js-engrenage/commit/fa6f0e762d2c1730567eb31c042cc0edbed537bb) Thanks [@apademide](https://github.com/apademide)! - - Write the solution base tsconfig: `files: []` and `references` to every owned environment tsconfig with `check: true`
  - Write `compilerOptions.tsBuildInfoFile` in every environment tsconfig, under `<cache.dir>/typescript`
  - Write `skipLibCheck: false` in the `tests.dist` tsconfig

- [`c275867`](https://github.com/AUAUST/lib-js-engrenage/commit/c2758679c34ff78aec117de51eb0af569697a234) Thanks [@apademide](https://github.com/apademide)! - `createTsdownConfig` sets tsdown's `target` from the resolved `src` runtime (the baseline browsers and Node minimum, or the Node major) instead of falling back to `engines.node`.

- [`41419a0`](https://github.com/AUAUST/lib-js-engrenage/commit/41419a05d4cf421195d126010c36e84656d51590) Thanks [@apademide](https://github.com/apademide)! - - `engrenage typecheck:dist` checks the `tests.dist` tsconfig and fails clearly when the variant is disabled, its file is missing or `tests` is inactive; `engrenage typecheck` fails when no environment is referenced (every `check` is false)

- [`8973f04`](https://github.com/AUAUST/lib-js-engrenage/commit/8973f04a6c46c16d3e7f8df55ec720e5b7afdd47) Thanks [@apademide](https://github.com/apademide)! - - `createVitestConfig` passes the `tests` tsconfig (the `tests.dist` one in build mode) as `test.typecheck.tsconfig`, so test type checks run on a solution base; the top-level `tsconfig` stays on the base for the package-name `paths`

### Patch Changes

- [`a51311e`](https://github.com/AUAUST/lib-js-engrenage/commit/a51311ea067379638b754795d5f2ed33a3808b06) Thanks [@apademide](https://github.com/apademide)! - - Agent references resolve package fragments with ESM conditions, so fragments a package exports only under `import` can be referenced

- [`e46d370`](https://github.com/AUAUST/lib-js-engrenage/commit/e46d370006216e19f53d3b74f4d96d730b1f58c1) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage agents skills [add <name>]` to install shared agent skills for Claude Code and Codex, and keep them current on `engrenage sync agents`
  - Add the `issue-planning` skill and its Claude Code `planner` agent, which plan work as a tree of GitHub issues without implementing it
  - Add the `issue-implementation` skill and its Claude Code `worker` agent, pinned to Sonnet, which implement one planned issue as written
  - Accept `model` in a skill's agent metadata

- [`8c60fcb`](https://github.com/AUAUST/lib-js-engrenage/commit/8c60fcb25a41a231d8d5e7db75c292b201b71738) Thanks [@apademide](https://github.com/apademide)! - The `ci:check` script added by `engrenage init` lints without the ESLint cache, so type-aware rules catch errors caused by changes in imported modules as CI does.

- [`967c703`](https://github.com/AUAUST/lib-js-engrenage/commit/967c703d06b3ca050fed161b86734bdb7c468cfc) Thanks [@apademide](https://github.com/apademide)! - - Make `engrenage sync --check` pass right after `engrenage init`: init now syncs once, and a single sync pass writes the build output directory (`/dist`) into the ignore files even when `tsconfig.json` does not exist yet
  - Run the selected sync targets in their declared order, with the tsconfig target first, instead of the order they were typed

- [`6e07fdf`](https://github.com/AUAUST/lib-js-engrenage/commit/6e07fdfa133d24334054bb1bd8ac20087f2b8fdf) Thanks [@apademide](https://github.com/apademide)! - - Apply the `debt-markers` agent rule to all files and let agents mark debt they notice in files they only read, without searching for it
  - Allow only technical or required comments in the `implementation` agent instructions, and forbid comments that describe the code
  - Make agents try an alternative before changing repository-wide configuration, and report each such change separately
  - Define debt in the `debt-markers` agent rule by its gap to the ideal code instead of a list of signs, and treat any doubt as debt

- [`11ffd6c`](https://github.com/AUAUST/lib-js-engrenage/commit/11ffd6c474601a56c6acd8ed8ad0e614561bb3aa) Thanks [@apademide](https://github.com/apademide)! - - Make the `debugging` skill look for and mark debt along its diagnosis path
  - Fix the `debugging`, `issue-implementation` and `issue-planning` skill descriptions contradicting their agents' "use proactively"

- [`346847b`](https://github.com/AUAUST/lib-js-engrenage/commit/346847bd30bd80203918d93d13b641e18c606755) Thanks [@apademide](https://github.com/apademide)! - - Stop falling back to the base tsconfig when `tsconfig.tests.dist.json` is missing: `config.tests.dist.tsconfig.path` is now `undefined`, and the build-mode Vitest config and `engrenage tsc:dist` fail naming the file and `engrenage sync`

- [`66f6241`](https://github.com/AUAUST/lib-js-engrenage/commit/66f6241340908d1bf162572bf298156c9b486570) Thanks [@apademide](https://github.com/apademide)! - - `engrenage eslint` no longer adds `--cache` and `--cache-location` when `--no-cache` is passed

- [`fa7d47b`](https://github.com/AUAUST/lib-js-engrenage/commit/fa7d47b2271c2f959a31555ab8a08abf7427517e) Thanks [@apademide](https://github.com/apademide)! - - Condense the `implementation` agent instructions section without changing its rules

- [`ea0e18d`](https://github.com/AUAUST/lib-js-engrenage/commit/ea0e18d9de172e82bfacf672f66639ce5f5480e1) Thanks [@apademide](https://github.com/apademide)! - - Fix `engrenage sync` rewriting JSON objects that already hold the synced value, which reformatted them and made `sync --check` fail on formatted files such as `tsconfig.json` paths

- [`50df351`](https://github.com/AUAUST/lib-js-engrenage/commit/50df351ce48d981ed68e677718b9272d3a322ca6) Thanks [@apademide](https://github.com/apademide)! - Read issue comments in the issue-planning and issue-implementation skills, and pass `--repo <owner>/<repo>` when the debugging skill reads issues.

- [`cbc4a01`](https://github.com/AUAUST/lib-js-engrenage/commit/cbc4a0129caa556c313d09a0fff1b211e96f923b) Thanks [@apademide](https://github.com/apademide)! - - Format the files `engrenage sync` and `engrenage init` write with the project's Prettier when it is installed, so synced output passes `prettier --check`; `sync --check` no longer reports format-only drift

- [`a725a38`](https://github.com/AUAUST/lib-js-engrenage/commit/a725a381133a1367f4a7fa21a22aa0478294281d) Thanks [@apademide](https://github.com/apademide)! - - Write in `tsconfig.tests.dist.json` only the fields that differ from `tsconfig.tests.json`, and remove the `include`, `exclude`, `target`, `lib` and `types` it inherits unless the `tests.dist` tsconfig configures them

- [`4fd1846`](https://github.com/AUAUST/lib-js-engrenage/commit/4fd184618fba63a3457cfa8b4d8ef3034dd4fe5d) Thanks [@apademide](https://github.com/apademide)! - - Build declarations with the `src` tsconfig, so the build works again with a solution base tsconfig

## 0.4.3

### Patch Changes

- [`2721271`](https://github.com/AUAUST/lib-js-engrenage/commit/27212710da21e456efb777067aa49dcd712581c1) Thanks [@apademide](https://github.com/apademide)! - - Fix initialization before engrenage's TypeScript presets are installed
  - Add missing esbuild and resolver build approvals to new and existing pnpm workspaces while preserving explicit choices

- [`1e7c7dc`](https://github.com/AUAUST/lib-js-engrenage/commit/1e7c7dcd8a1af050597c1b7b9e553c13bd43a82c) Thanks [@apademide](https://github.com/apademide)! - - Clarify that user questions invite explanation and comparison without implicitly requesting a change.
  - Require explicit consent for instruction changes and distill requests into minimal, actionable rules with clarified intent.

- [`67c0ca5`](https://github.com/AUAUST/lib-js-engrenage/commit/67c0ca572d3f718f73b99baf06cf261f0ce80ef6) Thanks [@apademide](https://github.com/apademide)! - - Offer Istanbul coverage during init and add the coverage script only when its provider is present
  - Offer a missing coverage script when re-running init with Istanbul installed

- [`d9b284d`](https://github.com/AUAUST/lib-js-engrenage/commit/d9b284ddc146250d3ce9a44c6ae5a9f0a895c967) Thanks [@apademide](https://github.com/apademide)! - - Add optional shared backlog setup and migrate legacy Claude backlogs to `.ai/backlog/`.
  - Add an indexed backlog template, scoped maintenance rules and brief shared agent guidance.
  - Add a shared scratchpad with explicit backlog triage instructions and randomized kawaii placeholders.

## 0.4.2

### Patch Changes

- [`b2ff895`](https://github.com/AUAUST/lib-js-engrenage/commit/b2ff89541f1f3774d0b677b2d9e28b32f8305c03) Thanks [@apademide](https://github.com/apademide)! - Disable too strict TypeScript rules

## 0.4.1

### Patch Changes

- [`1f093b4`](https://github.com/AUAUST/lib-js-engrenage/commit/1f093b4ea16f72ae48f77d03f168cb7c4511548c) Thanks [@apademide](https://github.com/apademide)! - - Allow object literal type assertions while continuing to enforce `as` syntax

- [`5440c22`](https://github.com/AUAUST/lib-js-engrenage/commit/5440c22b18a25e9baafbd81d5e0abfb51eb9e978) Thanks [@apademide](https://github.com/apademide)! - - Allow standalone `void` statements to explicitly ignore promises.

- [`2cf7014`](https://github.com/AUAUST/lib-js-engrenage/commit/2cf7014daedea4eb6e35fe049928868c56f7ec84) Thanks [@apademide](https://github.com/apademide)! - - Allow small objects to remain inline while preserving existing multiline formatting.
  - Wrap objects with three or more properties, nested objects, and sibling objects in arrays and argument lists when one requires multiline formatting.

- [`57212f7`](https://github.com/AUAUST/lib-js-engrenage/commit/57212f721ac18f4fbac0ccd9dc020cc9d615114c) Thanks [@apademide](https://github.com/apademide)! - Add recommended stylistic TypeScript ESLint rules

- [`7c9248f`](https://github.com/AUAUST/lib-js-engrenage/commit/7c9248f78c1e4c89ed6b727d566b4716ef588c29) Thanks [@apademide](https://github.com/apademide)! - - Preserve defined global types from env.d.ts in tsdown declaration output

- [`7dcba49`](https://github.com/AUAUST/lib-js-engrenage/commit/7dcba49fa6e36f59a0a8240059cb6bdccae30bd9) Thanks [@apademide](https://github.com/apademide)! - - Remove legacy Claude hook command migration and the `legacyEditHookCommand` export

- [`41c172a`](https://github.com/AUAUST/lib-js-engrenage/commit/41c172a4909866e2dc82fe3fd32564ff81a6defa) Thanks [@apademide](https://github.com/apademide)! - - Enable recommended typed ESLint rules for code with type checking enabled

## 0.4.0

### Minor Changes

- [`2512af8`](https://github.com/AUAUST/lib-js-engrenage/commit/2512af832820c119e4bcb13816cec2c568f7b084) Thanks [@apademide](https://github.com/apademide)! - - Move Claude commands under `engrenage agents claude` and migrate generated hook commands.
  - Select preferred agents during init and generate setup only for selected agents.
  - Add Codex instructions with a scoped rule mapping and patch formatting hooks.
  - Read paths frontmatter from shared rule sources without embedding it into instruction bodies.

### Patch Changes

- [`a8583d1`](https://github.com/AUAUST/lib-js-engrenage/commit/a8583d1b317c18d3283a0d7b1bfde8be9ae61134) Thanks [@apademide](https://github.com/apademide)! - - Separate reviewing missing setup from approving changes in `engrenage init`
  - Ask before creating Vite, Vitest and tsdown configs or filling missing package fields

- [`42259ed`](https://github.com/AUAUST/lib-js-engrenage/commit/42259eda54e7c713672be577af3b037aa31140a7) Thanks [@apademide](https://github.com/apademide)! - - Add interactive agent rule selection and installation by name.
  - Generate initial agent sections from ordered default metadata.
  - Install only default rules during automatic initialization.

- [`079d6d2`](https://github.com/AUAUST/lib-js-engrenage/commit/079d6d2f43436822f45ea3110e992eaca2c35ccb) Thanks [@apademide](https://github.com/apademide)! - - Allow constant conditions, void expressions as arguments and `await` member access in test files
  - Drop `no-unsafe-member-access` and `unicorn/no-negation-in-equality-check`
  - Allow empty object literals in type assertions
  - Allow concise arrows returning simple arrays or literals asserted `as const`

- [`7c84ebc`](https://github.com/AUAUST/lib-js-engrenage/commit/7c84ebcd94e35ac50432d136e328d9f05842874a) Thanks [@apademide](https://github.com/apademide)! - - Set `publishConfig.access` to `public` when `engrenage init` creates a public scoped package
  - Add the shared `agents/rules/changesets.md` agent rules fragment

- [`b349efa`](https://github.com/AUAUST/lib-js-engrenage/commit/b349efabc56595a4227ada6fd2ee1b9644b9e0c2) Thanks [@apademide](https://github.com/apademide)! - - Require blank lines around let and const declarations except between declarations of the same kind

## 0.3.0

### Minor Changes

- [`75f8994`](https://github.com/AUAUST/lib-js-engrenage/commit/75f8994bac01aafb3647edbc7f335a3db2092ad7) Thanks [@apademide](https://github.com/apademide)! - `define()` and `define.values` accept any JSON-serializable value (including objects with `toJSON`, such as `Date` and `URL`) and fail clearly on values that cannot be serialized. The `GlobalValue` and `Globals` types are removed. The `packageJson` passed to `define.values` exposes standard fields such as `version`, `description`, `license`, `author`, `engines` and `files`, each validated when read.

- [`da30bdb`](https://github.com/AUAUST/lib-js-engrenage/commit/da30bdbd32923ea819bd5cbfb613f310a00e1687) Thanks [@apademide](https://github.com/apademide)! - Enforce the `node:` protocol for Node.js builtin imports and dashed lowercase text encoding identifiers (`utf-8`).

- [`406e89b`](https://github.com/AUAUST/lib-js-engrenage/commit/406e89b17d43365071c3df2bd3d5243d8751ddea) Thanks [@apademide](https://github.com/apademide)! - Rename `auaust/func-style` to `auaust/prefer-function-declaration` and allow function expressions assigned to a typed variable.

- [`3c60f65`](https://github.com/AUAUST/lib-js-engrenage/commit/3c60f6556f94c334bca78b9ad0a5b5e9d7806297) Thanks [@apademide](https://github.com/apademide)! - Group the promise and async rules under the `promises` conventions, reported as `auaust/<rule>` and toggleable per convention. Enable `await-thenable`, allowing promise aggregators to receive arrays that mix promises and other values.

### Patch Changes

- [`e96c744`](https://github.com/AUAUST/lib-js-engrenage/commit/e96c744b9bbf62e22d8690ceca292b03f13e2b50) Thanks [@apademide](https://github.com/apademide)! - Allow `__DUNDER__` variables in the naming convention.

- [`5d2ea4c`](https://github.com/AUAUST/lib-js-engrenage/commit/5d2ea4cf39a2670f9c5802a48f3020aec31331d3) Thanks [@apademide](https://github.com/apademide)! - Autofix naming convention reports by renaming the declaration and its references to camelCase or PascalCase, skipping exported declarations and names that would collide.

- [`fb0d06e`](https://github.com/AUAUST/lib-js-engrenage/commit/fb0d06e263d222100129dde9afd4928ac089229a) Thanks [@apademide](https://github.com/apademide)! - Allow unused parameters named `ignored…`, `unused…` or prefixed with `_` in `no-unused-vars`.

- [`f42f4b8`](https://github.com/AUAUST/lib-js-engrenage/commit/f42f4b8484838ee8b9a613ae78f71e03867f4174) Thanks [@apademide](https://github.com/apademide)! - Add `eslint:fix` and `eslint:suppress` commands, and have `engrenage init` add `typecheck`, `lint:check`, `lint:fix` and `lint:suppress` scripts, with `format` calling `engrenage prettier`.

- [`512d509`](https://github.com/AUAUST/lib-js-engrenage/commit/512d509f56faaa23fc4f4d221bf0cf9e05876253) Thanks [@apademide](https://github.com/apademide)! - Report literals widened by their primitive only when written in the union itself, such as `"a" | string`, no longer through a referenced type, such as `Operator | string`. The rule is now the `auaust/no-redundant-types` convention.

- [`26cfbaa`](https://github.com/AUAUST/lib-js-engrenage/commit/26cfbaae672f08b1748cbfe2e9abe7948197e019) Thanks [@apademide](https://github.com/apademide)! - Allow type parameters used only in a function's declared return type, such as `cast<Value>(target: unknown): Value | null`, which callers use to type the result. Type parameters that are never used, or used only once elsewhere, are still reported. The rule is now the `auaust/no-unnecessary-type-parameters` convention.

## 0.2.0

### Minor Changes

- [`a054aa8`](https://github.com/AUAUST/lib-js-engrenage/commit/a054aa8b9cec532f0e7ae3b8bb698f073da8207e) Thanks [@apademide](https://github.com/apademide)! - - Build every `<bin dir>/<name>.ts` and `<bin dir>/<name>/index.ts` as the `<bin dir>/<name>` entry, from the `bin.dirs` of `engrenage.config.ts`, and remove the tsdown `bins` option

- [`2aa09e6`](https://github.com/AUAUST/lib-js-engrenage/commit/2aa09e6d2019b5cd0a2118358299697f56c89eec) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage claude hook edit`, which fixes, formats and lints the file a Claude Code edit touched and reports the remaining lint errors to the agent
  - Add the hook to `.claude/settings.json` through `engrenage init` and the `claude` sync target, opted out with `agents.claudeSettings: false`
  - Shorten the shared code-style rules to the lint conventions that are not fixed automatically

- [`3bcf531`](https://github.com/AUAUST/lib-js-engrenage/commit/3bcf5316e890283b9683f0260abee6f8a08508e6) Thanks [@apademide](https://github.com/apademide)! - - Add `engrenage init` to set up a project, or add the pieces it is missing on later runs
  - `engrenage sync` only updates existing files; `init` creates them
  - Write all synced files at once and restore them when a write fails

- [`0f808a1`](https://github.com/AUAUST/lib-js-engrenage/commit/0f808a1b1bdc784b3e9b0f727e3998bdd6235b87) Thanks [@apademide](https://github.com/apademide)! - - Add a `define` config option whose `values` (a record, or a function of `packageJson` and `filesystem`) are serialized and passed as `define` to tsdown, Vite and Vitest
  - Add the `define(value, { exact, type, scope, description })` helper to type a global exactly, override its type, limit it to tests or builds or document its declaration
  - Add the `globals` sync target, writing `declare const` declarations into the `// @define` block of `typescript.envFile` (`env.d.ts` by default), disabled by `define.types: false`
  - Allow block markers without arguments in `syncBlocks`
  - `createViteConfig` takes an `{ isTesting }` option

- [`fe09f61`](https://github.com/AUAUST/lib-js-engrenage/commit/fe09f618d0dab32efe1f80d665c13840a8b94f4d) Thanks [@apademide](https://github.com/apademide)! - - Accept an `info` severity in conventions, the built-in rule maps and the configs passed to `defineEslintConfig`; ESLint receives it as `warn`
  - Show the rules declared `info` at info severity in VS Code, derived from the project's ESLint config by `engrenage sync`
  - Declare the `naming` and `noUnusedVariables` conventions and the DOM unicorn rules as `info`
  - Enable more unicorn rules for likely bugs, dead code, clearer APIs and early exits, leaving out those that conflict with the toolkit and primitive-kit helpers
  - Add the `stylistic.numericSeparators` convention
  - Make the `vscode` sync target and `syncVscodeFiles` asynchronous

- [`28a8bfa`](https://github.com/AUAUST/lib-js-engrenage/commit/28a8bfab064cbb0a7f84d12da4fd560bc3a07108) Thanks [@apademide](https://github.com/apademide)! - - Root `engrenage init` at the working directory and start a package from an empty directory with `pnpm init --bare`
  - Ask the project type first and use it as the default for the following questions; `--yes` takes every default
  - Ask the package name and visibility, and set `version`, `license`, `private` and `author` when missing
  - Ask the build tool (tsdown, Vite or none) and whether to test with Vitest, and create the matching config files
  - Create a missing `tsconfig.json` and, for libraries, `tsconfig.dist.json`
  - Add the standard scripts for the chosen tools instead of failing placeholder scripts
  - Resolve `packageJsonPath`, `tsconfigPath` and the other file locations through `config.filesystem` when read; a missing configured file now fails when read instead of when the config loads
  - Read tsconfig files inside the project through `config.filesystem`
  - Change `defineViteConfig` to take options first, with a `test` layer, and set `resolve.tsconfigPaths` in `createViteConfig`
  - Add `createVitestLayer`; `createVitestConfig` now returns only the test overrides and `defineVitestConfig` builds on `defineViteConfig`

- [`e9a6f43`](https://github.com/AUAUST/lib-js-engrenage/commit/e9a6f43c498162246e803bc13733d7452cfd3668) Thanks [@apademide](https://github.com/apademide)! - - Split the `stylistic.paddingLines` convention into `paddedReturns`, `paddedMultilineDeclarations`, `paddedMultilineExpressions`, `paddedBlocks`, `imports.paddedImports` and `imports.paddedExports`, each reported under its own `auaust/*` rule
  - Pad types, interfaces, functions, classes, enums, namespaces and block statements with blank lines
  - Add `bracedCases`, `paddedCases`, `unpaddedSwitches` and `groupedOverloads` stylistic conventions

- [`9932dfa`](https://github.com/AUAUST/lib-js-engrenage/commit/9932dfa4d6def1e87944b14fe0ed10cab58c8b8d) Thanks [@apademide](https://github.com/apademide)! - - Add `directories.output` and `build.emptyOutDir` to `engrenage.config.ts`; the output directory still defaults to the tsconfig `outDir` and is emptied before each build by default
  - Apply them to tsdown (`outDir`, `clean`), Vite (`build.outDir`, `build.emptyOutDir`) and the Vitest output guard
  - Print "Typechecking..." or "Linting..." before `engrenage tsc`, `tsc:dist` and `eslint`, and "All good!" when they pass
  - Load `tsdown.config.ts` with tsx by default in `engrenage tsdown`, and add `tsx` as an optional peer dependency that `engrenage init` installs with tsdown

- [`5a9924b`](https://github.com/AUAUST/lib-js-engrenage/commit/5a9924b02331120fb355d6b853a68cd98edaa98a) Thanks [@apademide](https://github.com/apademide)! - - Add the `auaust/prefer-return-void` stylistic convention: a non-function block holding only an expression statement and a bare `return` becomes `return void expression;`
  - Add the `auaust/no-return-undefined` stylistic convention, fixing `return undefined;` into `return;`
  - Enable `no-useless-return` in the recommended rules

- [`254d62c`](https://github.com/AUAUST/lib-js-engrenage/commit/254d62ca91074b560561268d53024551cdfa36a4) Thanks [@apademide](https://github.com/apademide)! - - Add `config.filesystem`, a cached view of the project files that reads lazily and writes everything on flush
  - Sync targets, `syncFiles`, `syncIgnoreFile` and `syncBarrels` take the resolved config first and write through `config.filesystem` instead of returning results
  - Read `config.packageJson` and `config.environment` through `config.filesystem`, so they follow pending writes
  - Add `--vscode-settings` and `--vscode-extensions` to `engrenage sync`, and create a VS Code file when its `vscode` option is `true`
  - Limit the changesets sync to `$schema`; `engrenage init` adds `@changesets/cli` and runs `changeset init`
  - Add the `@auaust/engrenage/pnpm` entry; `engrenage init` creates a missing `pnpm-workspace.yaml`
  - Declare `@changesets/cli` as an optional peer dependency

- [`66a4c72`](https://github.com/AUAUST/lib-js-engrenage/commit/66a4c72f554a30dde8fd46fd2d165feae847e8af) Thanks [@apademide](https://github.com/apademide)! - - Add the `imports.noExternalNamespace` convention, reserving namespace imports and `export * as` re-exports for project modules
  - Sort project namespace imports, then project default imports, into their own groups after the named project imports
  - Group wildcard re-exports after the named ones
  - Let comments partition import sorting, as they already do for exports
  - Report `import-x/no-named-as-default` as an error
  - Remove `performance.noValibotNamespace`, which `imports.noExternalNamespace` covers, and drop namespace imports from `performance.noZodNamespace`
  - Resolve imports against the project's own tsconfig instead of the one in the working directory

- [`477a212`](https://github.com/AUAUST/lib-js-engrenage/commit/477a21274ad42b079befcdeb7f67494be5e2c02d) Thanks [@apademide](https://github.com/apademide)! - `defineViteConfig`, `defineVitestConfig` and `defineTsdownConfig` callbacks now receive the resolved config as their first argument, followed by the tool's own arguments.

- [`cdcb48b`](https://github.com/AUAUST/lib-js-engrenage/commit/cdcb48b14e8b1e023adca2dfc21be392000d4aba) Thanks [@apademide](https://github.com/apademide)! - - Rename the ESLint convention scopes: `files.code`, `files.config`, `files.discovered`, `files.generated`, `files.test`, `files.source`, `files.bin`, `files.scripts`, `files.tests`, `files.code.published` and `files.code.private` select code files; `dir.source`, `dir.bin`, `dir.scripts`, `dir.tests`, `dir.published` and `dir.private` select every file in those directories
  - Move `packageJsonPropertyOrder` out of `@auaust/engrenage/eslint/constants`, compose it from shared package.json field groups, and order `optionalDependencies` before `peerDependencies` and `inlinedDependencies` after them
  - Run type tests by default in `engrenage vitest`, `vitest:watch` and `vitest:dist`; pass `--no-typecheck` to skip them
  - Print a start message and "All good!" for `engrenage vitest`, `vitest:dist`, `vitest:coverage`, `prettier:check` and `sync --check`
  - Use `engrenage typecheck:dist` in the standard `build` script
  - Reject block markers with an unknown directive or no arguments, and `@end` markers that close no block

- [`a054aa8`](https://github.com/AUAUST/lib-js-engrenage/commit/a054aa8b9cec532f0e7ae3b8bb698f073da8207e) Thanks [@apademide](https://github.com/apademide)! - - Group `engrenage.config.ts` by meaning instead of by kind, and mirror the groups on the resolved config:
    - `code: { files, configFiles, discoveredFiles }`
    - `source: { dirs }`, `bin: { dirs }`, `scripts: { dirs }`, with `src`, `bin` and `scripts` as defaults
    - `test: { dirs, files, fixtureFiles, coverageDir }`
    - `build: { outDir, emptyOutDir }`
    - `codegen: { files }`
    - `typescript: { tsconfig, distTsconfig }`, `git: { gitignore }`, `prettier: { prettierignore }`
    - `agents: { instructionFiles, snippetsDir }`
  - Remove `directories`, `files`, `tsconfigPath`, `distTsconfigPath`, `gitignorePath` and `prettierignorePath` from the resolved config
  - Accept a single string or an array for every input list, including `presets`
  - Rename the ESLint convention scopes to `code`, `config`, `discovered`, `testFiles`, `source`, `bin`, `scripts`, `tests`, `public` (source and bin) and `private` (tests and scripts)
  - `filesIn` takes one or more directories and globs and returns every combination

- [`6cdd03e`](https://github.com/AUAUST/lib-js-engrenage/commit/6cdd03e0e9e9e6927ad39736f585e699e2b2f6d2) Thanks [@apademide](https://github.com/apademide)! - - Expose every convention rule as `auaust/<rule>`, named after the upstream rule it delegates to, with our options as defaults that projects override key by key; the upstream rule is turned off where the convention applies
  - Rename the convention rules accordingly (`curly` becomes `auaust/curly`, `import-x/no-duplicates` becomes `auaust/no-duplicates`, `@stylistic/padded-blocks` becomes `auaust/unpadded-switches`, …) and replace the `rules` field of conventions with `delegates` and `severity`
  - Replace the `bracedCases` convention with `switches` (`unicorn/switch-case-braces`, `no-fallthrough` reporting unused fallthrough comments) and `noReturnUndefined` with `noUselessUndefined` (`unicorn/no-useless-undefined`)
  - Add the `assignments`, `conditionals`, `exhaustiveSwitches`, `functionDeclarations`, `nameReplacements`, `naming`, `objects`, `typeChecks`, `typeStyle`, `voidPlacement` and `voidReturns` stylistic conventions, `comparisons.noTypeofUndefined`, `imports.noCommonjs` and `promises.returnAwait`
  - Report `naming-convention` as a warning, shown as info in VS Code
  - Replace the `recommendedRules` constant with one constant per plugin: `coreRules`, `typescriptRules`, `typescriptTypeAwareRules`, `importRules`, `stylisticRules` and `unicornRules`
  - Add `eslint-plugin-unicorn` and enable `unicorn/prefer-node-protocol`
  - Enable more correctness rules from ESLint, typescript-eslint (type-aware ones on published and private code) and import-x
  - Enable the recommended `eslint-plugin-package-json` validators
  - Add the `typeAware` ESLint option to turn off every rule that needs type information

### Patch Changes

- [`895ff77`](https://github.com/AUAUST/lib-js-engrenage/commit/895ff77f12aa73fcc9a4ddfc7498c2227539e301) Thanks [@apademide](https://github.com/apademide)! - - Add the `globals.noMathStatics` convention, reporting the `Math` functions that `@auaust/toolkit/math` replaces
  - Let `defineGlobalReplacement` take the list of properties to report

- [`fe1f048`](https://github.com/AUAUST/lib-js-engrenage/commit/fe1f0484df569c31894eb9c604a23a79338475d9) Thanks [@apademide](https://github.com/apademide)! - - Enforce consistent property quotes with `auaust/quote-props` (all quoted or none, methods and shorthand left alone) and set Prettier's `quoteProps` to `preserve`
  - Keep quoted keys in long form with `auaust/object-shorthand` while accepting quoted method shorthand
  - Prefer type arguments on the constructor with `auaust/consistent-generic-constructors`
  - Pad switch cases only once a case body spans several lines or the switch already uses blank lines
  - Let `delegateRule` take its name and the upstream messages to ignore as options

- [`359529f`](https://github.com/AUAUST/lib-js-engrenage/commit/359529fbc85e66efcb106ff90247758cbdff1387) Thanks [@apademide](https://github.com/apademide)! - Allow template literal bodies in `auaust/no-complex-concise-arrows`, restrict `auaust/no-runtime-typeof` to `typeof` comparisons, and configure `prefer-const` with `destructuring: "all"` through the new `stylistic.preferConst` convention.

- [`3c0e7db`](https://github.com/AUAUST/lib-js-engrenage/commit/3c0e7db308501bc2320ee4fc80ae680eafd44736) Thanks [@apademide](https://github.com/apademide)! - - Require `eslint` as a peer dependency, since the `engrenage` CLI always loads it

- [`0728692`](https://github.com/AUAUST/lib-js-engrenage/commit/0728692872b58b4d0b4c2170a80c443ac73f25c3) Thanks [@apademide](https://github.com/apademide)! - The package.json property order places `sideEffects` and tool configs such as `prettier` after scripts and dependencies.

## 0.1.1

### Patch Changes

- [`58c32c3`](https://github.com/AUAUST/lib-js-engrenage/commit/58c32c3c6384a48e43e9c8ca617fd8cf47a49542) Thanks [@apademide](https://github.com/apademide)! - Fix TS2883 in consumer config files that emit declarations: `@auaust/engrenage/config` now re-exports `ConfigInput`, and `Config` and `ResolvedConfig` are interfaces, so their inferred types are named through public entries.

- [`43822b1`](https://github.com/AUAUST/lib-js-engrenage/commit/43822b11a588ffe443d8a8faa3e99f4e17480bed) Thanks [@apademide](https://github.com/apademide)! - The tsdown preset enables `publint` and `attw` only when the project depends on `publint` and `@arethetypeswrong/core`, instead of failing at the pack step when they are not installed.

## 0.1.0

### Minor Changes

- [`fc32d19`](https://github.com/AUAUST/lib-js-engrenage/commit/fc32d19cb8ee56a5aa7781faf62e9b609ae2c565) Thanks [@apademide](https://github.com/apademide)! - `importOrder` puts `@auaust/*` imports in their own group, between the other packages and the project imports, with value imports before type-only imports. The autofix reorders existing imports.

- [`d692c46`](https://github.com/AUAUST/lib-js-engrenage/commit/d692c4678afa3d1bb2cead5253a10eda5ba66571) Thanks [@apademide](https://github.com/apademide)! - `syncBarrels` fills `// @barrel <glob> <mode>` blocks, which replace `@reference` and `@registry`. The glob is relative to the barrel, or to the root with a leading `/`, and matches every module except the barrel itself and declaration files. The mode picks the re-export: `all` writes `export * from`, `named` writes `export { <file> } from` and `default` writes `export { default as <file> } from`; file names that are not identifiers, or that collide, fail. Barrels are found under `directories.source` and selected by directory (`src/eslint`) or, when unambiguous, by directory name. Block fillers receive every argument of their marker.
  
  **Breaking:**
  
  - Barrel blocks must use `@barrel`: `// @reference <directory>` becomes `// @barrel /<directory>/*.ts all`.
  - `@auaust/engrenage/typescript/constants` drops `barrelModules`; `barrelFiles` is now one glob matched in each source directory.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - `engrenage sync changesets` (`syncChangesetConfig` from `@auaust/engrenage/changesets`) writes the shared fields of `.changeset/config.json` when `@changesets/cli` is a dependency: `baseBranch`, `commit`, `format`, `updateInternalDependencies`, `access` from `publishConfig.access` (`restricted` by default), `$schema` pinned to the installed `@changesets/config` version, and `changelog`, which uses `@changesets/changelog-github` with `repo` derived from `package.json#repository` when that generator is installed and the repository is on GitHub. Other fields, such as `ignore`, `fixed` and `linked`, stay as the project sets them. `PublishAccess` is exported from `@auaust/engrenage`.
  
  **Breaking:**
  
  - `@auaust/engrenage/vscode/constants` drops `emptyObjectFile` and `formattingOptions`.

- [`0cc2063`](https://github.com/AUAUST/lib-js-engrenage/commit/0cc20635b3c01e99d95a2af544107125e6a2f73d) Thanks [@apademide](https://github.com/apademide)! - `loadConfig` finds `engrenage.config.*` with c12's own lookup, so the config can also live in `.config/` (`.config/engrenage.ts` or `.config/engrenage.config.ts`), in any format c12 supports. The lookup starts in the given directory (`process.cwd()` by default) and walks up to the nearest `package.json`, so tools running from a subdirectory of the project find it. The project root is the directory holding the config, or the parent of `.config/`. Without a config, the defaults are rooted at the nearest `package.json` directory, or the starting directory when there is none.
  
  **Breaking:**
  
  - Several config files in one directory no longer fail: c12 picks the first in its order.
  - The config of a parent directory now applies to its subdirectories, up to the nearest `package.json`.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - `directories.source` defaults to `["src", "bin", "scripts"]`, so conventions scoped to source directories and barrel discovery cover `bin/` and `scripts/` without configuration. Missing directories are ignored, and a configured list still replaces the default.

- [`13381c8`](https://github.com/AUAUST/lib-js-engrenage/commit/13381c8146bfebe141dbfaf7a5addf52033a3a27) Thanks [@apademide](https://github.com/apademide)! - Expose each domain's constants as an entry, so projects can reuse engrenage's defaults: `@auaust/engrenage/config/constants` (global config defaults such as `defaultCodeFiles`, `defaultSourceDirectories`, `defaultFixtureFiles`, `builtinGeneratedFiles`, and known file names), `@auaust/engrenage/eslint/constants`, `@auaust/engrenage/typescript/constants`, `@auaust/engrenage/agents/constants` and `@auaust/engrenage/prettier/constants` (`defaultOptions`, also the default export of `@auaust/engrenage/prettier`).

- [`97c8faf`](https://github.com/AUAUST/lib-js-engrenage/commit/97c8faf4623ee576a4637e3c96882f9291993914) Thanks [@apademide](https://github.com/apademide)! - Add `engrenage sync [targets…] [--check]`, which syncs every project file engrenage derives from the config. Without targets it runs all of them. With `--check` it writes nothing, reports each outdated file and exits non-zero. Each changed file is reported as `created`, `synced` or `outdated`. The first targets are `agents` and `vscode`.
  
  The new `@auaust/engrenage/vscode` entry exports `syncVscodeFiles`, and `@auaust/engrenage/vscode/constants` exports the `integrations` it applies. Each integration applies only when the project declares its package:
  
  - `eslint`: ESLint fix on save, with the built-in organize and sort imports actions turned off, plus the ESLint extension recommendation.
  - `prettier`: Prettier as the default formatter, format on save and `prettier.requireConfig`, plus the Prettier extension recommendation.
  - `typescript`: `js/ts.tsdk.path` pointing to the workspace TypeScript, with the deprecated `typescript.tsdk` removed.
  
  Only these keys are written into `.vscode/settings.json`, and missing recommendations are appended to `.vscode/extensions.json`. Comments and every other key stay as they are. The new `vscode.settings` and `vscode.extensions` config keys decide which files are synced: `true` syncs the file and creates it when missing, `false` ignores it, and the default syncs it only when it exists.
  
  **Breaking:** `engrenage agents sync` is removed in favour of `engrenage sync agents`.
  
  **Breaking:** `syncFiles` takes a list of `{ file, initial?, update }` entries instead of shared `files` and `update` options. A missing file is created from `initial`; without `initial` it fails. `syncFiles`, `syncAgentFiles` and `syncBarrels` now return `{ file, status }` results instead of the outdated file paths. `FileSync`, `SyncResult`, `SyncResults` and `SyncStatus` are exported from `@auaust/engrenage`.

- [`491bbff`](https://github.com/AUAUST/lib-js-engrenage/commit/491bbff9a1448fd1b046d4c4c8f118af45138377) Thanks [@apademide](https://github.com/apademide)! - Every entry now re-exports all of its types, and the root entry every shared helper. New exports:
  
  - `@auaust/engrenage`: `validate` (valibot validation with errors naming the subject and each failing key) and the read-only list types `Directories`, `Files` and `Globs`;
  - `@auaust/engrenage/eslint`: `AuaustRules`, `PerfectionistRules` and `UnusedImportsRules`;
  - `@auaust/engrenage/prettier`: `Options`;
  - `@auaust/engrenage/typescript`: `BarrelMode` and `Tsconfig`.

- [`e70afad`](https://github.com/AUAUST/lib-js-engrenage/commit/e70afad37f3b25e75335575531e2df7f043571c1) Thanks [@apademide](https://github.com/apademide)! - Add `defineEslintConfig(options | (engrenage) => options, ...configs)` to `@auaust/engrenage/eslint`. It loads `engrenage.config.ts`, builds the AUAUST configuration from the global values (`directories.source`, `directories.test`, `files.code`, `files.test`, `files.fixtures`, `files.config`, `files.discovered`, `files.generated`, `files.gitignore`), appends the native ESLint configs, and resolves to the flat config array, so `eslint.config.ts` can export it directly. Options toggle categories by purpose:
  
  - `ignore`: the gitignore file, `files.generated`, `coverage/**`, the tsconfig `outDir` and `files.fixtures` under each test directory (`tests/**/fixtures/**` by default);
  - `recommended`: the ESLint and typescript-eslint presets with the AUAUST adjustments;
  - `globals`, `comparisons`, `stylistic`, `imports`, `promises`, `structure`: `false` turns the whole category off, and an object turns off single conventions (`{ comparisons: { noRuntimeTypeof: false } }`). Unknown keys are rejected.
  
  Each restriction is now its own rule under the `auaust/` namespace (`auaust/no-runtime-typeof`, `auaust/no-array-is-array`, `auaust/no-object-statics`, `auaust/no-is-null`, `auaust/no-is-undefined`, `auaust/no-loose-undefined`, `auaust/no-complex-concise-arrows`, `auaust/no-dynamic-import`, `auaust/no-misplaced-tests`), typed in `Rules`. Scoping one off is a native config (`{ files: ["src/utils/is*.ts"], rules: { "auaust/no-runtime-typeof": "off" } }`), and the project's own `no-restricted-syntax` and `no-restricted-properties` no longer replace engrenage's restrictions. `Array.isArray` is now also reported when destructured or accessed with brackets.
  
  `ConfigInput` accepts callback arguments. Validation errors from a union now name the failing nested key.
  
  **Breaking:**
  
  - `createEslintConfig` now takes `(config: ResolvedConfig, options?: Options)` instead of `Conventions`; the `Conventions` type is removed.
  - `createBaseRules`, `createImportRules`, `createStylisticRules`, `createRestrictedSyntaxRules` and `createPromiseRules` are removed: use `defineEslintConfig` options.
  - `filesIn(directory, codeFiles)` takes the code files glob.
  - Restriction reports and `eslint-disable` comments use the `auaust/…` rule IDs instead of `no-restricted-syntax` and `no-restricted-properties`.
  - `syncBlocks(content, syntax, fillers)` takes a record of fillers keyed by directive instead of one fill function.
  - `restrictImports`, `restrictProperties`, `restrictSyntax` and the `ImportPattern`, `RestrictedProperty` and `SyntaxRestriction` types are removed: each restriction is its own `auaust/*` rule, and `Rules` types the options of `no-restricted-imports`, `no-restricted-properties` and `no-restricted-syntax`.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - `createTsdownConfig` builds ES modules only: it sets `format: "esm"` and resolves bundled dependencies through their `module` field before `main`.
  
  **Breaking:**
  
  - A `package.json` without `"type": "module"` fails the build.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - `files.fixtures` is matched inside each test directory, and the resolved `config.files.fixtures` lists the resulting root-relative globs (`tests/**/fixtures/**` by default). ESLint ignores and Vitest excludes the same files.
  
  **Breaking:**
  
  - Vitest no longer excludes fixture directories outside the test directories.
  - `config.files.fixtures` is a list of globs instead of a single glob.
  - `filesIn` moves from `@auaust/engrenage/eslint` to the root entry.

- [`0cc2063`](https://github.com/AUAUST/lib-js-engrenage/commit/0cc20635b3c01e99d95a2af544107125e6a2f73d) Thanks [@apademide](https://github.com/apademide)! - tsdown entries skip tsconfig path aliases that are neither the package name nor one of its subpaths (`~/*`, `@/*`, `$lib/*`) instead of failing, so projects with internal aliases can build. Those aliases keep resolving from the tsconfig in TypeScript, tsdown and Vitest. The package's own aliases are still validated.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - `directories.coverage` (default `coverage`) sets the coverage directory: Vitest writes its reports there, ESLint ignores it, and the `project` ignore preset lists it in `.gitignore` and `.prettierignore`. File names shared across tools, package names and the `package.json` types (`PackageType`) live in the root constants.
  
  **Breaking:**
  
  - `@auaust/engrenage/config/constants` drops `coverageDirectory` (now `defaultCoverageDirectory`), `configFileName`, `packageFile` and the `default…File` names of `tsconfig.json`, `tsconfig.dist.json`, `.gitignore` and `.prettierignore`, which move to the root constants as `engrenageConfigFile`, `packageFile`, `tsconfigFile`, `distTsconfigFile`, `gitignoreFile` and `prettierignoreFile`.
  - The root constant `changesets` is renamed `changesetsCli`.
  - `@auaust/engrenage/git/constants` drops `coverageIgnores`, and the `defaults` ignore preset no longer lists the coverage directory.

- [`be428e8`](https://github.com/AUAUST/lib-js-engrenage/commit/be428e8d2acb017362ab868f904c8d3c094059e1) Thanks [@apademide](https://github.com/apademide)! - Add the `gitignore` and `prettierignore` targets to `engrenage sync`, which fill `# @ignore <preset>` blocks in `.gitignore` and `.prettierignore`. A block runs until the next marker, so consecutive presets share one `# @end`. Lines outside the blocks stay as they are, and a file without markers is left untouched. An unknown preset fails with an error naming the marker and the file. Each preset writes one or more titled groups, each under a `# <Title>` comment and separated by blank lines.
  
  Both files offer a `defaults` preset with their fixed groups and a `project` preset with the groups inferred from the config:
  
  - `.gitignore`:
    - `defaults`: `JavaScript` (`node_modules`, pnp and pnpm store files, `*.tgz`, `*.tsbuildinfo`, `.eslintcache`, npm and pnpm debug logs), `Package locks` (the lockfiles of other package managers, never `pnpm-lock.yaml`), `Operating systems` (macOS and Windows metadata files), `Environment` (`.env` and `.env.*`, except `.env.example`), `Logs` (`/logs`, `*.log`) and `Editors` (JetBrains, Fleet, Nova, Sublime Text, Vim swap and Visual Studio files; `.vscode` stays project-owned, since the `vscode` target syncs files there). Each group is also its own preset: `javascript`, `lockfiles`, `os`, `env`, `logs`, `editors`.
    - `project`: `Output` (the tsconfig `outDir`) and `Coverage`, anchored to the root.
  - `.prettierignore`:
    - `defaults`: `Package locks` (the `.gitignore` group plus `pnpm-lock.yaml`) and `ESLint suppressions`.
    - `project`: the same `Output` and `Coverage` groups as `.gitignore`, `Changelog` when the project depends on `@changesets/cli`, and `Codegen` with `files.generated` anchored to the root.
  
  The new `@auaust/engrenage/git` entry exports `syncGitignoreFile`, and `@auaust/engrenage/git/constants` its groups. `@auaust/engrenage/prettier` exports `syncPrettierignoreFile`, and `@auaust/engrenage/prettier/constants` its groups, which extend the git ones. `@auaust/engrenage` exports the shared `syncIgnoreFile` with its `IgnorePresets` and `GlobGroup` types. The new `files.prettierignore` config key (default `.prettierignore`) points to the Prettier ignore file.
  
  The resolved config gains `directories.output`, the tsconfig `outDir` when it lies inside the project root. `files.generated` now holds only the configured globs: ESLint adds `coverage/**` and `directories.output` to its ignores itself, so linting ignores the same files as before.

- [`ee88308`](https://github.com/AUAUST/lib-js-engrenage/commit/ee88308e303a980897ab329742b7c8b988a87c37) Thanks [@apademide](https://github.com/apademide)! - Add the `importOrder`, `exportOrder` and `noUnused` conventions to the ESLint `imports` category, all autofixable.
  
  - `importOrder` (eslint-plugin-perfectionist) groups imports by source, separated by blank lines: side-effect imports, Node builtins, packages, then project imports (subpath `#…`, internal and relative). Within each group, value imports come before type-only imports, and paths are sorted naturally. Inside braces, values come before types.
  - `exportOrder` sorts exports naturally with values before types. Comments split exports into separate sections that are sorted independently, so generated blocks stay intact.
  - `noUnused` (eslint-plugin-unused-imports) removes unused imports.
  
  `support codegen barrels` now writes re-exports in the same natural order.

- [`0cc2063`](https://github.com/AUAUST/lib-js-engrenage/commit/0cc20635b3c01e99d95a2af544107125e6a2f73d) Thanks [@apademide](https://github.com/apademide)! - `importOrder` reads the project tsconfig, so imports through any path alias (`$lib/…`, `§/…`) sort with the project imports instead of the packages. Imports are classified with TypeScript's module resolution.
  
  `Convention.rules` and the `rules` of `defineConvention` accept a function of the resolved config, for rule options that depend on the project.

- [`9c59743`](https://github.com/AUAUST/lib-js-engrenage/commit/9c597431b34d32d859e64d1fc3eaa6d679c80231) Thanks [@apademide](https://github.com/apademide)! - Two new shared agent rules describe the AUAUST helper libraries:
  
  - `@auaust/engrenage/agents/rules/prefer-toolkit.md` covers the `@auaust/toolkit` conventions: object helpers instead of `Object.*`, `isArray`, `isNull`/`isUndefined` only as callbacks, subpath entries, `is<Type>` helpers, and preferring toolkit when primitive-kit provides the same helper.
  - `@auaust/engrenage/agents/rules/prefer-primitive-kit.md` covers the `@auaust/primitive-kit` conventions: subpath entries, and helpers over native methods with an equivalent.
  
  A project that depends on a library references its rule from `.claude/rules/`, so the rule is either present and strict or absent.
  
  **Breaking:** `code-style.md` and the `auaust-libraries` section no longer mention toolkit or primitive-kit. Projects using these libraries must reference the new rules to keep that guidance.

- [`7e49ec9`](https://github.com/AUAUST/lib-js-engrenage/commit/7e49ec9f1e2ae74fbdef944f5b4fae391905213d) Thanks [@apademide](https://github.com/apademide)! - Add the `library.json` and `library.dist.json` tsconfig presets. `library.json` extends `base.json` and places `outDir` and `rootDir` in the consuming project. `library.dist.json` type-checks `tests/**/*.ts` and every `env.d.ts` against the built package; extend it after the project's own tsconfig (`"extends": ["./tsconfig.json", "@auaust/engrenage/tsconfig/library.dist.json"]`).
  
  **Breaking:** `base.json` now sets `declaration: false`, so running `tsc` directly no longer writes `.d.ts` files next to sources. Build tools that generate declarations must enable them explicitly (for tsdown: `dts: { compilerOptions: { declaration: true } }`).

- [`426e165`](https://github.com/AUAUST/lib-js-engrenage/commit/426e165bf3ebc79789ea4b60643b95e88e4161ed) Thanks [@apademide](https://github.com/apademide)! - `engrenage sync workflows` (`syncWorkflowFiles` from the new `@auaust/engrenage/github` entry) writes the GitHub Actions workflows of a workflow set into `.github/workflows/`. Each file starts with a generated header and is overwritten as a whole. A project uses the set named after one of its presets, provided it declares the set's required packages. The new `github.workflows` config key picks a set explicitly, or turns the workflows off with `false`. `@auaust/engrenage/github/constants` exports `workflowSets`, and the templates ship as `@auaust/engrenage/github/workflows/<set>/*.yml`.
  
  The `library` set needs `@changesets/cli` and the `ci:check`, `ci:test`, `ci:build` and `ci:publish` scripts; sync fails when `package.json` does not declare one of them.
  
  - `ci.yml` runs on pull requests and on pushes to branches other than `main`. It installs with `--frozen-lockfile`, then runs `ci:check`, `ci:test` and `ci:build` as separate steps.
  - `publish.yml` runs on pushes to `main`. It runs the same steps, then `changesets/action` with `ci:publish`, and declares `id-token`, `contents` and `pull-requests: write`.
  - Node is set up with `node-version-file: package.json`, so the project declares its CI Node version in `devEngines.runtime` (or `engines.node`). pnpm comes from `devEngines.packageManager`.
  
  `PackageJson` exposes `scripts`.

- [`e73fece`](https://github.com/AUAUST/lib-js-engrenage/commit/e73feceade383e7e1271ba2fc9ef2f8f0d2b2f53) Thanks [@apademide](https://github.com/apademide)! - Report `*.test.*` and `*.spec.*` TypeScript files outside the test directories in `createEslintConfig` and `createRestrictedSyntaxRules`, which now accepts `testDirectories` (default `["tests"]`). Export the `testFiles`, `testDirectories` and `misplacedTestRestriction` configuration values from `@auaust/engrenage/eslint`.

- [`fc32d19`](https://github.com/AUAUST/lib-js-engrenage/commit/fc32d19cb8ee56a5aa7781faf62e9b609ae2c565) Thanks [@apademide](https://github.com/apademide)! - Native configs passed to `defineTsdownConfig` and `defineEslintConfig` can be callbacks, like those of `defineViteConfig` and `defineVitestConfig`: `(inlineConfig, context, engrenage) => config` for tsdown and `(engrenage) => config` for ESLint, sync or async. A callback returning nothing adds no config.

- [`ee88308`](https://github.com/AUAUST/lib-js-engrenage/commit/ee88308e303a980897ab329742b7c8b988a87c37) Thanks [@apademide](https://github.com/apademide)! - Add the `noLooseEqual` convention to the ESLint `comparisons` category: strict equality is required except for `== null`, `typeof` comparisons and comparisons between two literals (`eqeqeq: ["error", "smart"]`).

- [`ae85512`](https://github.com/AUAUST/lib-js-engrenage/commit/ae8551214a937b5af32ea75b45abcdef546e9a07) Thanks [@apademide](https://github.com/apademide)! - New `imports.noUnusedVariables` convention: unused local variables, functions and types are reported as warnings (`unused-imports/no-unused-vars`), so imports only they use can be removed too. The VS Code sync shows them as info through `eslint.rules.customizations`. Turn it off with `imports: { noUnusedVariables: false }`.

- [`fc32d19`](https://github.com/AUAUST/lib-js-engrenage/commit/fc32d19cb8ee56a5aa7781faf62e9b609ae2c565) Thanks [@apademide](https://github.com/apademide)! - The ESLint config now lints every `package.json` with eslint-plugin-package-json: top-level keys follow the sort-package-json order (`package-json/order-properties`), and `config`, `dependencies`, `devDependencies`, `optionalDependencies`, `overrides`, `peerDependencies`, `peerDependenciesMeta` and `scripts` are sorted (`package-json/sort-collections`). `exports` keeps its order, since tsdown generates it. Both rules are autofixable and typed in `Rules`. The `packageJson: false` option turns them off.

- [`ae85512`](https://github.com/AUAUST/lib-js-engrenage/commit/ae8551214a937b5af32ea75b45abcdef546e9a07) Thanks [@apademide](https://github.com/apademide)! - `package-json/order-properties` now follows the sort-package-json order with `bin` and `scripts` moved right after `type`, and `inlinedDependencies` right after `devDependencies`. `sort-collections` now sorts `inlinedDependencies` (it listed the misspelled `inlineDependencies`).

- [`cacf66f`](https://github.com/AUAUST/lib-js-engrenage/commit/cacf66f6c3a9eb46a73db87efa04d1bb325e1ce6) Thanks [@apademide](https://github.com/apademide)! - Add the `@auaust/engrenage/config` entry and its `engrenage.config.ts` project file, which holds globally relevant values: `directories` (`source`, `test`), `files` (`code`, `test`, `fixtures`, `config`, `discovered`, `generated`, `gitignore`, `tsconfig`) and `agents` (`instructionFiles`, `snippetsDirectory`). `defineConfig` types the file and accepts either the config object or a callback returning it, sync or async. That input shape is exported as `ConfigInput<Data>` from `@auaust/engrenage`, for every `define…Config` to share. `loadConfig(cwd?)` looks for `engrenage.config.*` in the current directory only (no upward search, no `.config/` directory), warns once and falls back to defaults when it is missing, and rejects unknown keys with an error naming the file and each key path. `loadConfig` reads no project file besides `engrenage.config.*`: it validates it and locates `package.json`, `files.tsconfig` (`tsconfig.json` by default) and `files.gitignore` (`.gitignore` by default). A configured file that does not exist fails, even under its default name; a missing default file resolves to `undefined`. The resolved config holds `root`, `raw` (the validated config as written, without defaults), the absolute `packageJsonPath`, `tsconfigPath` and `gitignorePath`, and `resolve()`, which resolves a path against the root and rejects paths escaping it. Everything else is a lazy, memoized getter, so a file is only read when a value needs it: `directories`, `files` and `agents` merge the defaults with the config; `files.generated` defaults to an empty list. `packageJson` (`manifest`, `name`, `imports`) and `tsconfig` (`compilerOptions` with `extends` and `${configDir}` resolved by TypeScript, root-relative `outDir`, `paths`) expose strict accessors that fail when the file or the field is missing, mirrored under `optional` by accessors returning `undefined` instead; invalid values fail in both. `PackageJson` and `Accessors` are exported from `@auaust/engrenage/config`, and `Tsconfig` from `@auaust/engrenage/typescript`. `c12` and `valibot` are now runtime dependencies.
  
  `engrenage agents sync` reads `agents.instructionFiles` from the config. A bare reference first resolves inside `agents.snippetsDirectory` when the file exists there, then as a package specifier. An unresolved reference fails, naming the reference and the file. `resolveAgentReference` is exported from `@auaust/engrenage/agents`.
  
  **Breaking:**
  
  - `engrenage agents sync` drops `--root`: run it from the project root.
  - `syncAgentFiles` now takes `{ config, check }`, where `config` comes from `loadConfig`, instead of `{ root, check }`.
  - `@auaust/engrenage/eslint` no longer exports `baseRules`, `importRules`, `promiseRules`, `stylisticRules`, `syntaxRestrictions`, `sourceSyntaxRestrictions`, `restrictedProperties`, `misplacedTestRestriction`, `testDirectories`, `testFiles`, `toolConfigFiles` or `typescriptFiles`. The global values are now the defaults of `directories.test`, `files.test`, `files.config` and `files.code`.
  - `@auaust/engrenage/agents` no longer exports `agentFiles` (now the default of `agents.instructionFiles`) or `markdownBlocks`.
  - `@auaust/engrenage/typescript` no longer exports `barrelFiles` or `typescriptBlocks`.
  - `@auaust/engrenage/prettier` no longer exports `prettierOptions` by name: use its default export.
  - `@auaust/engrenage` no longer exports `resolvePath`, now an internal helper, or `resolveReference`: use `resolveAgentReference` from `@auaust/engrenage/agents`.
  - The shipped data files move from `config/` to `data/` in the package. The public paths `@auaust/engrenage/tsconfig/*.json` and `@auaust/engrenage/agents/{rules,sections}/*.md` are unchanged.

- [`e569309`](https://github.com/AUAUST/lib-js-engrenage/commit/e56930922099566c5a2ef9d6e4b1a83af2f36309) Thanks [@apademide](https://github.com/apademide)! - The resolved config exposes `environment`, a lazy view of the packages the project declares. `config.environment.hasDependency(name)` is true for every package listed in the `dependencies`, `devDependencies`, `peerDependencies` or `optionalDependencies` of `package.json`, and for the package's own name. It is always false without a `package.json`. The new `packageJson.dependencies` accessor lists those package names, and an invalid dependency field fails with the field name. `Environment` is exported from `@auaust/engrenage/config`, and `PackageNames` from `@auaust/engrenage`.
  
  ESLint conventions can declare `requires`, a list of package names. Such a convention is on by default only when the environment has every one of them, on top of its presets. ESLint options still turn it on or off individually or by category.
  
  **Breaking:** library-specific conventions now require their library.
  
  - `noObjectStatics`, `noArrayIsArray`, `noIsNull`, `noIsUndefined` and `noToolkitRoot` require `@auaust/toolkit`.
  - `noPrimitiveKitRoot` requires `@auaust/primitive-kit`.
  - `noValibotNamespace` requires `valibot`.
  - `noZodClassic` and `noZodNamespace` require `zod`.
  
  A project that does not declare a library no longer gets these conventions unless its options enable them explicitly.

- [`a8cb7e0`](https://github.com/AUAUST/lib-js-engrenage/commit/a8cb7e0ee36dd3f76f3e93c8cab93df8fdcdc521) Thanks [@apademide](https://github.com/apademide)! - `engrenage.config.ts` accepts `presets`, a list of built-in preset names (for now only `"library"`), resolved as `config.presets` (default `[]`). The names live in `presets` from `@auaust/engrenage/config/constants`, and `Preset` and `Presets` are exported from `@auaust/engrenage/config`. ESLint conventions can list the presets that enable them: such a convention is on by default only when one of its presets is active, and ESLint options still turn it on or off individually or by category.
  
  A new `performance` ESLint category holds conventions enabled by the `library` preset in source directories: `noToolkitRoot` and `noPrimitiveKitRoot` report root imports of `@auaust/toolkit` and `@auaust/primitive-kit` in favor of their subpath entries, `noValibotNamespace` reports `import * as v from "valibot"`, `noZodClassic` reports imports of `zod` in favor of `zod/mini`, and `noZodNamespace` reports namespace, default and `z` imports from `zod/mini` in favor of named imports.

- [`d8c34cf`](https://github.com/AUAUST/lib-js-engrenage/commit/d8c34cfc32475bc7d04adae6f43dc6d2627749da) Thanks [@apademide](https://github.com/apademide)! - **Breaking:**
  
  - `@auaust/engrenage/typescript` no longer exports `readSubpathImports`: read `config.packageJson.imports` from `loadConfig` instead.
  - `syncBarrels` now takes `{ config, barrels, check }`, where `config` comes from `loadConfig`, instead of `{ root, barrels, check }`.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - List inputs engrenage never mutates are typed read-only: the native configs of the definers, `syncBarrels` barrels, `createTsdownEntries` path aliases and the tsdown `bundle` option. `ScopeReferences` and `PathAliases` name the read-only lists of `ScopeReference` and `PathAlias`, and `resolvePathAliases` returns `PathAliases`.

- [`b35fddb`](https://github.com/AUAUST/lib-js-engrenage/commit/b35fddbf84bfc18cc567e5fc78f67e248cf7edad) Thanks [@apademide](https://github.com/apademide)! - **Breaking:**
  
  - `@auaust/engrenage/vite` drops `createViteAliases` and the `Alias` type: Vitest resolves sources through Vite's `resolve.tsconfigPaths`.
  - `PathAlias` drops `alias`, keeping the `name` and `path` tsdown entries need.

- [`a55620d`](https://github.com/AUAUST/lib-js-engrenage/commit/a55620dc31ef16ea94e6aee9f3af39f3353e5d4f) Thanks [@apademide](https://github.com/apademide)! - `createVitestConfig` sets `test.isolate: false`, so test files share workers instead of each starting its own, and `test.restoreMocks: true`, so spies and mocks are restored after each test instead of leaking into the next files.
  
  **Breaking:**
  
  - Tests that rely on a fresh module state per file, or on a mock surviving past the test that created it, must restore that state themselves or opt back in with `test.isolate: true` or `test.restoreMocks: false` through a native config passed to `defineVitestConfig`.

- [`eb5f20a`](https://github.com/AUAUST/lib-js-engrenage/commit/eb5f20a3cc2a53b90e924ce0e0f7127aeb184147) Thanks [@apademide](https://github.com/apademide)! - Remove the `engrenage codegen barrels` command from the published CLI: it only served this package's own sources and now runs as an internal command. `syncBarrels` stays exported from `@auaust/engrenage/typescript`.

- [`65a9c7b`](https://github.com/AUAUST/lib-js-engrenage/commit/65a9c7b2f29e4ed0354ba6c21fae43d4a62e9eb5) Thanks [@apademide](https://github.com/apademide)! - Add tool proxy commands that run each tool with the flags the engrenage setup implies. They resolve the tool from the project (an optional peer dependency) and fail with the package to install when it is missing. The tool's exit code or signal becomes engrenage's.
  
  Further arguments are passed to the tool, `--help` included. Each proxy only adds the flags you did not give: `engrenage prettier --check` checks instead of writing, `engrenage tsc -p other.json` keeps your project, and options after `--` are left alone.
  
  | Command             | Runs                                                                |
  | ------------------- | ------------------------------------------------------------------- |
  | `tsc` (`typecheck`) | `tsc --noEmit --project <files.tsconfig>`                           |
  | `tsc:dist`          | `tsc --noEmit --project <files.distTsconfig>`                       |
  | `vitest`            | `vitest run --typecheck`                                            |
  | `vitest:watch`      | `vitest watch --typecheck`                                          |
  | `vitest:coverage`   | `vitest run --coverage`                                             |
  | `vitest:dist`       | `vitest run --typecheck --mode build`, which tests the built output |
  | `tsdown`            | `tsdown`                                                            |
  | `vite`              | `vite`                                                              |
  | `eslint`            | `eslint --cache --cache-location node_modules/.cache/eslint`        |
  | `prettier`          | `prettier --write --ignore-unknown`, unless a mode is given         |
  | `prettier:check`    | `prettier --check --ignore-unknown`, dropping `--write`             |
  | `prettier:all`      | `prettier --write --ignore-unknown <root>`                          |
  
  The `PackageJson` model exposes the manifest's `bin` field.

- [`5db58e0`](https://github.com/AUAUST/lib-js-engrenage/commit/5db58e0184ab04629bdb7454c050e9bab72a2e10) Thanks [@apademide](https://github.com/apademide)! - **Breaking:** tsconfig presets move from `@auaust/engrenage/typescript/presets/*.json` to `@auaust/engrenage/tsconfig/*.json` (for example `@auaust/engrenage/tsconfig/base.json`). `@auaust/engrenage/typescript` now holds only TypeScript helpers.

- [`6fa23b4`](https://github.com/AUAUST/lib-js-engrenage/commit/6fa23b4a8c6b6e63cacd242f1eceabc03e5cb370) Thanks [@apademide](https://github.com/apademide)! - Add the `@auaust/engrenage/tsdown` entry. `defineTsdownConfig(options | (inlineConfig, context, engrenage) => options, ...configs)` loads `engrenage.config.ts` and returns a tsdown config function, so `tsdown.config.ts` can export it directly. It builds the shared AUAUST library build from the resolved config: one entry per tsconfig `paths` alias (`createTsdownEntries`), `outDir` and `tsconfig` from `files.tsconfig`, declarations and source maps, generated `exports`, publint, attw (`node16` profile, `attwOptions` in `@auaust/engrenage/tsdown/constants`), and `failOnWarn` and `minify` in CI. In CI, the build fails when it changes `package.json`, so stale exports cannot be published. Native configs are merged last with tsdown's `mergeConfig` (objects merge, arrays concatenate). Options:
  
  - `bins`: extra entries (`{ "bin/engrenage": "bin/engrenage/index.ts" }`), excluded from `exports`; a bin that shadows a package entry fails;
  - `customExports`: file exports added to the generated `exports` (`{ "./tsconfig/*.json": "./data/tsconfig/*.json" }`);
  - `bundle`: the only dependencies allowed in the bundle, none by default.
  
  `createTsdownConfig(config, { ci }, options?)` builds the same config without loading it. The `InlineConfig` and `ConfigContext` types name tsdown's config function arguments. `tsdown` is now an optional peer dependency.

- [`0bd357a`](https://github.com/AUAUST/lib-js-engrenage/commit/0bd357a5d376d8a6d6a8f3bd7a4020b8dcceed9e) Thanks [@apademide](https://github.com/apademide)! - Type `Rules` from the schemas of ESLint core and every plugin the shipped configuration registers (`@typescript-eslint`, `import-x`, `@stylistic`), so rule names autocomplete and rule options are checked. Each source is also exported on its own (`CoreRules`, `TypescriptEslintRules`, `ImportXRules`, `StylisticRules`). Projects using other plugins can type their rules by augmenting `Rules` from `@auaust/engrenage/eslint`; unknown rule names remain accepted.

- [`c2f9985`](https://github.com/AUAUST/lib-js-engrenage/commit/c2f9985a89157c883ddb61cdc211c438e892df12) Thanks [@apademide](https://github.com/apademide)! - Add `defineViteConfig` to `@auaust/engrenage/vite` and the `@auaust/engrenage/vitest` entry.
  
  - `defineViteConfig(...configs)` loads `engrenage.config.ts` and returns a Vite config function. Each native config is an object or a `(env, engrenage) => config` callback, merged in order with Vite's `mergeConfig` over the project defaults from `createViteConfig(config)`: `root`, `tsconfig` from `files.tsconfig`, and `build.outDir` from the tsconfig `outDir`.
  - `defineVitestConfig(options?, ...configs)` does the same on top of the Vite defaults, with options given as an object or a `(env, engrenage) => options` callback, so it works in `vitest.config.ts` and `vite.config.ts` alike. `--mode build` tests the build output with the dist tsconfig and no aliases. Any other mode tests sources: imports resolve through the tsconfig `paths` (Vite's `resolve.tsconfigPaths`), and a resolve guard fails when an import of the package itself resolves into `outDir`, comparing real paths so symlinked projects are guarded too (disable it with `{ guardOutDir: false }`). Both modes pass the chosen tsconfig to Vite and to `test.typecheck`, exclude `files.fixtures` from the tests and default the coverage provider to `istanbul`, which consumers install only to run coverage. `createVitestConfig(config, env, options?)` and `createOutDirGuard` build the same pieces without loading the config; `buildMode` is in `@auaust/engrenage/vitest/constants`.
  - The root config gains `files.distTsconfig`. Without it, `tsconfig.dist.json` is used when present, else the tsconfig; a configured file that does not exist fails. The resolved config exposes it as `distTsconfigPath`.
  
  `vitest` is now an optional peer dependency.

### Patch Changes

- [`d692c46`](https://github.com/AUAUST/lib-js-engrenage/commit/d692c4678afa3d1bb2cead5253a10eda5ba66571) Thanks [@apademide](https://github.com/apademide)! - - `loadConfig` retries a load that failed instead of caching the error.
  - A tsconfig that matches no file yet still exposes its compiler options.
  - Subpath imports with conditional targets resolve through their `default` condition, and targets with several `*` fail instead of being skipped.
  - Path aliases outside the package name, wildcard aliases without exactly one `*` on each side fail with a message instead of producing broken tsdown entries, and targets only match files.

- [`0cc2063`](https://github.com/AUAUST/lib-js-engrenage/commit/0cc20635b3c01e99d95a2af544107125e6a2f73d) Thanks [@apademide](https://github.com/apademide)! - A tsconfig `outDir` outside the project root no longer breaks the resolved config: `tsconfig.outDir` stays relative to the root (`../build`) and is left out of ignored files. An `outDir` equal to the root now fails, naming the tsconfig.

## 0.0.1

### Patch Changes

- [`60a24eb`](https://github.com/AUAUST/lib-js-engrenage/commit/60a24eb43b3616cdb5bb53d2f8673d8df4064d96) Thanks [@apademide](https://github.com/apademide)! - Initial release of shared tooling configuration for AUAUST projects.

  - ESLint flat config builder with AUAUST base, import, stylistic, promise and restricted-syntax rules
  - Prettier config, usable directly as the `prettier` key or extended through a builder
  - Base tsconfig preset (`@auaust/engrenage/typescript/presets/base.json`)
  - Turns tsconfig `paths` into Vite aliases
  - Shared AGENTS.md sections and `.claude/rules` files, kept up to date in consuming projects through `@reference` blocks
  - `engrenage` CLI: `agents sync` syncs agent instruction files, `codegen barrels` generates `index.ts` barrels; both support `--check` for CI
