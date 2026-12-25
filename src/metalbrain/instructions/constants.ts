import {
  array,
  boolean,
  function_,
  looseObject,
  optional,
  picklist,
  record,
  string,
  union,
} from "valibot";

import { freeze } from "@auaust/toolkit/object";

import { markdownComment } from "#foundation/markdown/constants";
import type { BlockSyntax } from "#foundation/blocks";
import type { WordCapKind } from "#metalbrain/facts";
import type { InstructionKind } from "#metalbrain/instructions/types";
import type { ListSlotDeclaration, PackageSource } from "#nexus/extensions";
import type { Directory, File, Globs } from "#types";

// @debt repeats the marker form `toBlockSyntax` derives from a comment syntax, which this layer below `project` cannot reach
/**
 * Syntax of the HTML comments marking blocks in Markdown instruction files.
 */
export const markdownBlocks = freeze({
  open: `${markdownComment[0]} `,
  close: ` ${markdownComment[1]}`,
  padding: "\n\n",
} as const) satisfies BlockSyntax;

// @debt the marker repeats the form of `formatBlockMarker`, which this pure module cannot import from its confined role
/**
 * Marker closing a block in a Markdown instruction file.
 */
export const endMarker = `${markdownBlocks.open}@end${markdownBlocks.close}`;

/**
 * Package of metalbrain, which exports its instruction texts at its root.
 */
export const metalbrainPackage = "@auaust/metalbrain";

/**
 * Directory under which any other package exports its instruction texts.
 */
export const metalbrain = "metalbrain";

/**
 * Directory, among an origin's texts, of the supporting files several
 * skills share.
 */
export const sharedFilesKind = "shared";

/**
 * Frontmatter comment directive naming the keys sync leaves as written.
 */
export const preserveDirective = "@preserve";

// @debt the installed rules, and the default instruction files below, sit under `.claude`, one harness's directory held by the core
/**
 * Directory of the scoped rule files sync installs.
 */
export const rulesDirectory = ".claude/rules" satisfies Directory;

/**
 * Label naming each kind of word-capped text in instructions and reports.
 */
export const wordCapLabels = freeze({
  compass: "Plan **Compass**",
  context: "Issue **Context**",
  doneWhen: "Issue **Done when**",
  comment: "Issue comment",
  backlogEntry: "Backlog entry",
  logEntry: "Agent log entry",
} as const satisfies Record<WordCapKind, string>);

/**
 * The project's root instruction file, read by every agent runtime.
 */
export const agentsFile = "AGENTS.md" satisfies File;

// @debt the main session's shared files sit under `.claude` though `AGENTS.md` names them to every runtime
/**
 * Directory of the files only the main session reads, installed by sync.
 */
export const mainSharedDirectory = ".claude/shared" satisfies Directory;

/**
 * Shared files sync installs for the main session.
 */
export const mainSharedFiles = freeze([
  "request-analysis.md",
  "handoffs.md",
] as const);

/**
 * Block fillers metalbrain provides, which no extension may contribute
 * under the same name.
 */
export const builtInFillers = freeze([
  "compass",
  "planning-sheet",
  "word-caps",
  "agent-limits",
  "owners",
  "shared-body",
  "skill-file",
  "shared-file",
  "extension",
  "file",
] as const);

/**
 * Directory of local handoff files, kept out of git.
 */
export const handoffsDirectory = ".ai/handoffs/" satisfies Directory;

/**
 * Directory of dispatched agents' report files, shown by git but kept
 * out of commits.
 */
export const reportsDirectory = ".ai/reports/" satisfies Directory;

/**
 * Frontmatter keys sync writes into installed rule files.
 */
export const ruleFrontmatterKeys = freeze(["paths"] as const);

/**
 * Rule installed for each value of the attribution setting, the other one removed.
 */
export const attributionRules = freeze({
  true: "attribution",
  false: "no-attribution",
} as const);

/**
 * Instruction files when the config lists none.
 */
export const defaultInstructionFiles = freeze([
  "AGENTS.md",
  ".claude/rules/**/*.md",
  ".claude/skills/*/*.md",
  ".claude/agents/*.md",
  `${mainSharedDirectory}/*.md`,
] as const) satisfies Globs;

/**
 * Most words an instruction table cell may hold before checks ask to move
 * its rows into a list.
 */
export const tableCellWords = 25;

/**
 * Directory, among an origin's texts, holding the sources of each kind
 * of instruction.
 */
export const instructionDirectories = freeze({
  section: "sections",
  rule: "rules",
  skill: "skills",
  agent: "agents",
} as const satisfies Record<InstructionKind, string>);

/**
 * When an instruction's readers may read a document or rule beyond its body.
 */
export const readNeeds = freeze(["always", "sessions", "condition"] as const);

/**
 * Word cap role of the main session, beside each agent's `agent:<name>`.
 */
export const mainRole = "main";

/**
 * State file, in a workspace's state directory, holding each role's cap on the
 * project's own words it always loads, lowered as roles shrink.
 */
export const wordCapsFileName = "word-caps.json";

/**
 * Key by which a package states it also ships another's texts.
 */
export const shipsOthersFlag = "shipsOthers";

/**
 * Where a listed package states its instructions.
 */
export const agentsPackageSource = freeze({
  path: "agents",
  key: "instructions",
  flags: [shipsOthersFlag],
} as const) satisfies PackageSource;

// @debt restates the `InstructionEntry` port as a schema, typed as the slot's own `entry` to pass batiment/readonly-constants
/**
 * Shape of each entry contributed to the `agents.instructions` slot.
 */
export const instructionEntry: NonNullable<
  ListSlotDeclaration["entry"]
> = looseObject({
  kind: picklist(["section", "rule", "skill", "agent"]),
  name: string(),
  category: string(),
  default: optional(boolean()),
  when: optional(function_()),
  paths: optional(union([array(string()), function_()])),
  invocation: optional(picklist(["explicit", "implicit"])),
  description: optional(string()),
  body: optional(string()),
  readings: optional(record(string(), picklist(readNeeds))),
  readers: optional(record(string(), picklist(readNeeds))),
});

/**
 * The slots a config's `extensions` choose among.
 */
export const contributionSlots = freeze({
  "agents.instructions": {
    nameScope: "kind",
    packages: agentsPackageSource,
    entry: instructionEntry,
  },
  "agents.rules": {},
} as const);
