import {
  metalbrainHook,
  metalbrainProgram,
} from "#metalbrain/runtimes/constants";
import type { JsonIndentation } from "#foundation/json";
import type { HookDefinition } from "#metalbrain/claude/types";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { Directory, File } from "#types";

/**
 * Set in the shells Claude Code starts, telling its commands an agent runs them.
 */
export const claudeShellVariable = "CLAUDECODE";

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

/**
 * Command fragments identifying hooks sync wrote, so it removes those it no
 * longer produces and keeps the user's own.
 */
export const claudeHookMarkers = [`${metalbrainProgram} hook claude `] as const;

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
 * The data of the `claude` runtime a host contributes to its `agents.runtimes`
 * slot, with a loader for each part the adapters implement.
 */
export const claudeRuntime = {
  name: "claude",
  title: "Claude",
  instructions: claudeFile,
  skills: claudeSkillsDir,
  agents: claudeAgentsDir,
  variables: {
    shell: claudeShellVariable,
    session: claudeSessionVariable,
    headless: claudeVariables,
  },
} as const satisfies AgentRuntime;

/**
 * Prompt cache lifetimes a subagent's runs may write at.
 */
export const subagentCacheTtls = ["5m", "1h"] as const;

/**
 * Prompt cache lifetime of a subagent's runs when the config sets none.
 */
export const defaultSubagentCacheTtl = "5m" as const;

/**
 * Indentation of the values written to Claude Code's settings, before the
 * project's formatter prints them.
 */
export const settingsIndentation = {
  insertSpaces: true,
  tabSize: 2,
} as const satisfies JsonIndentation;
