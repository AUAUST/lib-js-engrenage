import { freeze } from "@auaust/toolkit/object";

import { engrenage } from "#constants";
import type { WordCapKind } from "#metalbrain/facts/index.ts";
import type { InstructionKind } from "#metalbrain/instructions/types/InstructionKind.ts";
import type { BlockSyntax } from "#types/BlockSyntax.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * Syntax of the HTML comments marking blocks in Markdown instruction files.
 */
export const markdownBlocks = freeze({
  open: "<!-- ",
  close: " -->",
  padding: "\n\n",
} as const) satisfies BlockSyntax;

// @debt the marker repeats the form of `formatBlockMarker`, which this pure module cannot import from its confined role
/**
 * Marker closing a block in a Markdown instruction file.
 */
export const endMarker = `${markdownBlocks.open}@end${markdownBlocks.close}`;

/**
 * Directory under which an origin package ships its instruction sources
 * and templates.
 */
export const metalbrain = "metalbrain";

/**
 * Directory, under an origin's metalbrain directory, of the supporting files
 * several skills share.
 */
export const sharedFilesKind = "shared";

/**
 * Frontmatter comment directive naming the keys sync leaves as written.
 */
export const preserveDirective = "@preserve";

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
export const mainSharedFiles = freeze(["request-analysis.md"] as const);

/**
 * Data file a new project's root instruction file starts from.
 */
export const agentsTemplate = `${engrenage}/${metalbrain}/templates/${agentsFile}`;

/**
 * Block fillers metalbrain provides, which no extension may contribute
 * under the same name.
 */
export const builtInFillers = freeze([
  "word-caps",
  "agent-limits",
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
 * Rules engrenage no longer ships, whose blocks sync removes.
 */
export const retiredRules = freeze([
  `${engrenage}/${metalbrain}/rules/instructions.md`,
] as const);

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
 * Directory, under an origin's metalbrain directory, holding the sources of
 * each kind of instruction.
 */
export const instructionDirectories = freeze({
  section: "sections",
  rule: "rules",
  skill: "skills",
} as const satisfies Record<InstructionKind, string>);
