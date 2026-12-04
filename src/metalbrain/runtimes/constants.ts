import type { Agent } from "#metalbrain/runtimes/types/Agent.ts";
import type { AgentTokens } from "#metalbrain/runtimes/types/AgentTokens.ts";
import type { HookDefinition } from "#metalbrain/runtimes/types/HookDefinition.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export {
  mainAgent,
  statsDirectory,
  thoroughnessExtension,
  thoroughnessLevels,
} from "#metalbrain/runtimes/hooks/constants.ts";

/**
 * Metalbrain's binary name in `node_modules/.bin`.
 */
export const metalbrainProgram = "metalbrain";

/**
 * Metalbrain's executable in the repository developing it, which hooks run there.
 */
export const metalbrainProgramSource = `bin/${metalbrainProgram}/executable.ts` satisfies File;

/**
 * Set in the shells Claude Code starts, telling its commands an agent runs them.
 */
export const claudeShellVariable = "CLAUDECODE";

/**
 * Variable marking each agent's shells, for agents that set one.
 */
export const agentShellVariables = {
  claude: claudeShellVariable,
} as const satisfies Partial<Record<Agent, string>>;

/**
 * Reasoning efforts an agent definition may request, lowest first.
 */
export const efforts = ["low", "medium", "high", "xhigh", "max"] as const;

/**
 * Prompt cache lifetimes a subagent's runs may write at.
 */
export const subagentCacheTtls = ["5m", "1h"] as const;

/**
 * Claude Code events metalbrain hooks into.
 */
export const hookEvents = [
  "PreToolUse",
  "PostToolUse",
  "Stop",
  "SubagentStart",
  "SubagentStop",
] as const;

/**
 * Cost of each token kind in units, relative to one input token.
 */
export const tokenWeights = {
  input: 1,
  cacheRead: 0.1,
  cacheWrite5m: 1.25,
  cacheWrite1h: 2,
  output: 5,
} as const satisfies Record<keyof AgentTokens, number>;

/**
 * Suffix of an agent run's stats file after the agent ID, by whether
 * the run ended.
 */
export const agentRunExtensions = {
  recorded: ".json",
  running: ".running",
} as const;

/**
 * Openings marking a subagent report as a stop, by the outcome each records.
 */
export const reportMarkers = [
  { outcome: "thoroughness", marker: "Thoroughness stop:" },
  { outcome: "scope", marker: "Scope stop:" },
  { outcome: "linked", marker: "Linked defect:" },
  { outcome: "blocked", marker: "Blocked:" },
] as const;

/**
 * How an agent run can end, `unreported` when it sent no report.
 */
export const agentOutcomes = [
  "completion",
  "thoroughness",
  "scope",
  "linked",
  "blocked",
  "unreported",
] as const;

/**
 * Model recorded for a run or call whose transcript names none.
 */
export const unknownModel = "unknown";

/**
 * Price tier named for a call no model fact prices, and for runs recorded
 * before tiers.
 */
export const standardTier = "standard";

/**
 * Speed Claude Code records for fast mode, and the price tier named for such a
 * call no model fact prices.
 */
export const fastTier = "fast";

/**
 * Claude Code's instructions entry, at the project root.
 */
export const claudeFile = "CLAUDE.md" satisfies File;

/**
 * Project settings sync writes Claude Code's hooks and permissions into.
 */
export const claudeSettingsFile = ".claude/settings.json" satisfies File;

/**
 * Command running Claude Code headless for dispatched agents.
 */
export const claudeBinary = "claude";

/**
 * Holds the current Claude Code session's ID, the default session for agent stats.
 */
export const claudeSessionVariable = "CLAUDE_CODE_SESSION_ID";

// @debt the kept names guess which `CLAUDE` variables a user configures, as Claude Code documents no split from those it sets for its own session and the processes it starts
/**
 * Claude Code variables a headless run drops: those under `prefix`, but the
 * `kept` ones a user configures.
 */
export const claudeVariables = {
  prefix: "CLAUDE",
  kept: [
    "CLAUDE_CONFIG_DIR",
    "CLAUDE_CODE_OAUTH_TOKEN",
    "CLAUDE_CODE_USE_BEDROCK",
    "CLAUDE_CODE_USE_VERTEX",
    "CLAUDE_CODE_USE_FOUNDRY",
  ],
} as const;

// @debt the `engrenage-hook` and `engrenage agents` markers only clean settings synced before `metalbrain hook`; drop once consumers have synced past them
/**
 * Command fragments identifying hooks sync wrote, so it removes those it no
 * longer produces and keeps the user's own.
 */
export const claudeHookMarkers = [
  "engrenage-hook claude ",
  `${metalbrainProgram} hook claude `,
  "engrenage agents claude hook ",
] as const;

/**
 * The program metalbrain hooks run.
 */
export const metalbrainHook = {
  name: metalbrainProgram,
  source: metalbrainProgramSource,
} as const;

/**
 * Hooks sync writes into Claude Code's settings, each running a metalbrain
 * hook command.
 */
export const claudeHooks = [
  {
    event: "PreToolUse",
    matcher: "Bash|Agent|Task|SendMessage",
    args: "hook claude PreToolUse guardToolUse",
    program: metalbrainHook,
  },
  {
    event: "PostToolUse",
    matcher: "Bash",
    args: "hook claude PostToolUse limitOutput",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "PostToolUse",
    matcher: "Edit|MultiEdit|Write",
    args: "hook claude PostToolUse lintEdit",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "SubagentStart",
    matcher: "*",
    args: "hook claude SubagentStart",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "Stop",
    matcher: "*",
    args: "hook claude Stop",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "SubagentStop",
    matcher: "*",
    args: "hook claude SubagentStop",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "PreToolUse",
    matcher: "*",
    args: "hook claude PreToolUse",
    async: true,
    program: metalbrainHook,
  },
  {
    event: "PostToolUse",
    matcher: "*",
    args: "hook claude PostToolUse",
    async: true,
    program: metalbrainHook,
  },
] as const satisfies readonly HookDefinition[];

/**
 * Stop hook of an agent whose definition sets `gate`, checking its work
 * before it stops.
 */
export const claudeStopHook = {
  args: "hook claude Stop gateStop",
  program: metalbrainHook,
} as const;

/**
 * Opening of an agent's PreToolUse hook command, followed by its default
 * thoroughness level.
 */
export const claudeThoroughnessHookArgs = "hook claude thoroughness --level";

// @debt permission entries are add-only: one engrenage stops producing stays in consumers' settings until sync records what it wrote (#229, #105)
// @debt the deny list names lefthook and engrenage's commit policy, which a host should contribute instead of metalbrain stating them
/**
 * Permission rules sync adds to Claude Code's settings, keeping agents from
 * bypassing git hooks or pushing.
 */
export const claudePermissions = {
  deny: [
    "Bash(git commit --no-verify*)",
    "Bash(git commit -n*)",
    "Bash(LEFTHOOK=0 *)",
    "Bash(LEFTHOOK=false *)",
    "Bash(git config core.hooksPath*)",
    "Bash(git push*)",
  ],
} as const;

/**
 * Claude Code's attribution settings, emptied so commits and pull requests
 * credit no tool.
 */
export const claudeHiddenAttribution = {
  commit: "",
  pr: "",
  sessionUrl: false,
} as const;

/**
 * Claude Code's scoped rule files, loaded with `CLAUDE.md` at startup.
 */
export const claudeRulesGlob = ".claude/rules/**/*.md";

/**
 * Where sync writes Claude Code's skills, one directory each.
 */
export const claudeSkillsDir = ".claude/skills" satisfies Directory;

/**
 * Where sync writes Claude Code's agent files.
 */
export const claudeAgentsDir = ".claude/agents" satisfies Directory;

/**
 * Entry file of a skill's directory.
 */
export const skillFileName = "SKILL.md" satisfies File;

/**
 * Frontmatter of a skill for runtimes without their own keys.
 */
export const skillFrontmatterKeys = ["name", "description"] as const;

/**
 * Frontmatter keys Claude Code reads in a skill, in written order.
 */
export const claudeSkillFrontmatterKeys = [
  "name",
  "description",
  "disable-model-invocation",
] as const;

/**
 * Frontmatter keys Claude Code reads in an agent file, in written order.
 */
export const claudeAgentFrontmatterKeys = [
  "name",
  "description",
  "model",
  "effort",
  "tools",
  "disallowedTools",
  "hooks",
] as const;

/**
 * Prompt cache lifetime of a subagent's runs when the config sets none.
 */
export const defaultSubagentCacheTtl = "5m" as const;

/**
 * Word cap role of the main session, beside each agent's `agent:<name>`.
 */
export const mainRole = "main";

// @debt kept only so sync deletes the Codex files of releases before its removal; drop once consumers have synced past it
/**
 * Files and markers of the removed Codex runtime that sync deletes.
 */
export const formerCodexFiles = {
  instructions: "AGENTS.override.md",
  hooks: ".codex/hooks.json",
  agents: ".codex/agents",
  skills: ".agents/skills",
  skillMetadata: "agents/openai.yaml",
  hookMarkers: ["engrenage-hook codex ", "engrenage agents codex hook "],
  provenance: "# Generated by engrenage from ",
} as const;
