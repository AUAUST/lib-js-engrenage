import { mkdir, writeFile } from "node:fs/promises";

import { expect, test } from "vitest";

import {
  findCommandFamily,
  readClaudeTranscript,
  recordClaudeRun,
} from "#metalbrain/claude";
import { recordRun } from "#metalbrain/claude/checks/operations/recordRun.ts";
import { findModelFact, readModelFacts } from "#metalbrain/hooks";
import { readAgentProgress } from "#metalbrain/runtimes/operations/readAgentProgress.ts";
import { readAgentRuns } from "#metalbrain/runtimes/operations/readAgentRuns.ts";
import { writeAgentRun } from "#metalbrain/runtimes/operations/writeAgentRun.ts";
import { formatAgentAggregate } from "#metalbrain/runtimes/utils/formatAgentAggregate.ts";
import { formatAgentOutcomes } from "#metalbrain/runtimes/utils/formatAgentOutcomes.ts";
import { formatAgentRuns } from "#metalbrain/runtimes/utils/formatAgentRuns.ts";
import { formatCount } from "#metalbrain/runtimes/utils/formatCount.ts";
import { summarizeAgentCalls } from "#metalbrain/runtimes/utils/summarizeAgentCalls.ts";
import { summarizeAgentTask } from "#metalbrain/runtimes/utils/summarizeAgentTask.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { parseIssue } from "#tests/helpers/parseIssue.ts";

const { claudeHost } = createOwnHosts(createTestReporter);

const usage = {
  input_tokens: 2,
  output_tokens: 100,
  cache_read_input_tokens: 1000,
  cache_creation_input_tokens: 500,
  cache_creation: {
    ephemeral_5m_input_tokens: 0,
    ephemeral_1h_input_tokens: 500,
  },
};

const transcript = [
  {
    type: "user",
    timestamp: "2026-11-12T22:00:00.000Z",
    message: { content: "Issue: AUAUST/lib-js-toolkit#204\n\nBrief." },
  },
  {
    type: "assistant",
    timestamp: "2026-11-12T22:01:00.000Z",
    message: {
      id: "first",
      model: "claude-opus-5-5",
      content: [
        {
          type: "tool_use",
          id: "a",
          name: "Bash",
        },
      ],
      usage,
    },
  },
  {
    type: "assistant",
    timestamp: "2026-11-12T22:01:00.000Z",
    message: {
      id: "first",
      model: "claude-opus-5-5",
      content: [
        {
          type: "tool_use",
          id: "b",
          name: "Read",
        },
      ],
      usage,
    },
  },
  {
    type: "assistant",
    message: {
      id: "synthetic",
      model: "<synthetic>",
      content: [],
      usage: { ...usage, output_tokens: 9999 },
    },
  },
  {
    type: "assistant",
    timestamp: "2026-11-12T22:10:00.000Z",
    message: {
      id: "second",
      model: "claude-opus-5-5",
      content: [{ type: "text", text: "Done." }],
      usage: { ...usage, cache_read_input_tokens: 4000 },
    },
  },
  {
    type: "assistant",
    timestamp: "2026-11-12T22:12:00.000Z",
    message: {
      id: "third",
      model: "claude-haiku-5-5",
      content: [],
      usage: { ...usage, cache_read_input_tokens: 100_000 },
    },
  },
]
  .map((entry) => JSON.stringify(entry))
  .join("\n");

test("summarizes a transcript once per message, skipping synthetic ones and torn lines", async () => {
  const project = createTemporaryProject({
    "agent.jsonl": `${transcript}\n{"type":"assist`,
  });

  const read = await readClaudeTranscript(project.resolve("agent.jsonl"));

  await expect(
    summarizeAgentTask({ agent: "agent" }, read, parseIssue),
  ).resolves.toEqual({
    issues: ["AUAUST/lib-js-toolkit#204"],
    outcome: "completion",
  });

  expect(summarizeAgentCalls(read)).toMatchObject({
    started: "2026-11-12T22:00:00.000Z",
    ended: "2026-11-12T22:12:00.000Z",
    turns: 3,
    tools: {
      Bash: 1,
      Read: 1,
    },
    models: [
      {
        model: "claude-opus-5-5",
        tier: "standard",
        calls: 2,
        tokens: {
          input: 4,
          cacheRead: 5000,
          cacheWrite5m: 0,
          cacheWrite1h: 1000,
          output: 200,
        },
      },
      {
        model: "claude-haiku-5-5",
        tier: "long",
        calls: 1,
        tokens: {
          input: 2,
          cacheRead: 100_000,
          cacheWrite5m: 0,
          cacheWrite1h: 500,
          output: 100,
        },
      },
    ],
    startContext: 1502,
    peakContext: 100_502,
  });
});

test("breaks a transcript down per tool result, cache gap and compaction", async () => {
  const toolTranscript = [
    {
      type: "assistant",
      timestamp: "2026-11-12T22:00:00.000Z",
      message: {
        id: "first",
        model: "claude-opus-5-5",
        content: [
          {
            type: "tool_use",
            id: "bash",
            name: "Bash",
            input: { command: "gh issue view 1" },
          },
          {
            type: "tool_use",
            id: "read",
            name: "Read",
            input: { file_path: "src/x.ts" },
          },
        ],
        usage: {
          ...usage,
          output_tokens_details: { thinking_tokens: 40 },
        },
      },
    },
    {
      type: "user",
      timestamp: "2026-11-12T22:00:01.000Z",
      message: {
        content: [
          {
            type: "tool_result",
            tool_use_id: "bash",
            content: "x".repeat(300),
          },
          {
            type: "tool_result",
            tool_use_id: "read",
            content: [{ type: "text", text: "y".repeat(50) }],
          },
        ],
      },
    },
    {
      type: "system",
      subtype: "compact_boundary",
      timestamp: "2026-11-12T22:03:00.000Z",
      compactMetadata: {
        trigger: "auto",
        preTokens: 150_000,
        postTokens: 20_000,
      },
    },
    {
      type: "assistant",
      timestamp: "2026-11-12T22:07:00.000Z",
      message: {
        id: "second",
        model: "claude-opus-5-5",
        content: [{ type: "text", text: "Done." }],
        usage: { ...usage, cache_read_input_tokens: 600 },
      },
    },
  ]
    .map((entry) => JSON.stringify(entry))
    .join("\n");

  const project = createTemporaryProject({ "agent.jsonl": toolTranscript });

  const summary = summarizeAgentCalls(
    await readClaudeTranscript(project.resolve("agent.jsonl")),
  );

  expect(summary).toMatchObject({
    results: {
      "Bash: gh issue view": { count: 1, chars: 300 },
      "Read": { count: 1, chars: 50 },
    },
    batched: 1,
    gaps: {
      under1m: 0,
      upTo5m: 0,
      upTo60m: 1,
      over60m: 0,
    },
    ttl5m: {
      count: 1,
      tokens: 600,
    },
    misses: {
      count: 1,
      tokens: 900,
    },
    thinking: 40,
    compactions: [
      {
        at: "2026-11-12T22:03:00.000Z",
        trigger: "auto",
        before: 150_000,
        after: 20_000,
      },
    ],
  });
});

test("names a shell command's family after its leading bare words", () => {
  expect(
    findCommandFamily("Bash", "cd /x && pnpm engrenage gate --worktree | tail"),
  ).toBe("Bash: pnpm engrenage gate");
});

test("prices runs per model, naming the models it cannot price", async () => {
  const tokens = {
    input: 1_000_000,
    cacheRead: 0,
    cacheWrite5m: 0,
    cacheWrite1h: 0,
    output: 1_000_000,
  };

  const facts = await readModelFacts();

  const prices = facts.models["claude-sonnet-5-5"]?.tiers[0]?.prices;

  function run(agent: string, model: string) {
    return {
      runtime: "claude",
      session: "session",
      agent,
      role: "worker",
      stops: 1,
      turns: 1,
      tools: {},
      models: [
        {
          model,
          tier: "standard",
          calls: 1,
          tokens,
        },
      ],
      startContext: 0,
      peakContext: 0,
    };
  }

  const output = formatAgentRuns(
    [run("sonnet00", "claude-sonnet-5-5"), run("mystery0", "claude-mystery-1")],
    facts,
    new Map(),
  );

  expect(output).toContain(
    "Unpriced models, left out of the cost: claude-mystery-1.",
  );

  expect(output).toMatch(/\| mystery0 \|.*\| \? \|/u);

  expect(output).toContain(
    `| sonnet00 | worker |  |  | claude-sonnet-5-5 | 1 | 0 | 0 | 1 | 0% | 0 | 0 (0) | ${formatCount(6_000_000)} | $${((prices?.input ?? 0) + (prices?.output ?? 0)).toFixed(2)} |`,
  );
});

test("finds model facts through aliases and dated ids", async () => {
  const facts = await readModelFacts();

  const dated = facts.models["claude-haiku-4-5-20251001"];

  expect(findModelFact(facts, "claude-haiku-4-5")).toBe(dated);

  expect(findModelFact(facts, "claude-sonnet-5-5-20261101")).toBe(
    facts.models["claude-sonnet-5-5"],
  );

  expect(findModelFact(facts, "claude-mystery-1")).toBeUndefined();
});

async function createRecordedProject() {
  const project = createTemporaryProject({ "agent.jsonl": transcript });

  const read = await readClaudeTranscript(project.resolve("agent.jsonl"));

  const identity = {
    runtime: "claude",
    session: "session",
    agent: "agent",
    role: "worker",
  };

  return {
    project,
    directory: project.resolve(".ai/stats"),
    run: {
      ...identity,
      ...summarizeAgentCalls(read),
      ...(await summarizeAgentTask(identity, read, parseIssue)),
    },
  };
}

test("rewrites an agent's record on each stop, counting its stops", async () => {
  const { project, directory, run } = await createRecordedProject();

  await writeAgentRun(directory, run);

  await writeAgentRun(directory, run);

  await expect(readAgentRuns(directory)).resolves.toEqual([
    { ...run, stops: 2 },
  ]);

  await expect(readAgentRuns(project.resolve("missing"))).resolves.toEqual([]);
});

test("reads only run records, never an agent's other stats files", async () => {
  const { project, directory, run } = await createRecordedProject();

  await writeAgentRun(directory, run);

  await writeFile(
    project.resolve(".ai/stats/session/agent.thoroughness.json"),
    JSON.stringify({ level: "scoped", warned: [] }),
  );

  const expected = [{ ...run, stops: 1 }];

  await expect(readAgentRuns(directory)).resolves.toEqual(expected);

  await expect(
    readAgentRuns(project.resolve(".ai/stats/session")),
  ).resolves.toEqual(expected);

  await expect(
    writeAgentRun(directory, { ...run, agent: "agent.thoroughness" }),
  ).rejects.toThrow('Invalid agent id "agent.thoroughness"');
});

test("records the thoroughness notice and warnings a run received", async () => {
  const { project, directory, run } = await createRecordedProject();

  const thoroughness = {
    level: "standard",
    limit: 1000,
    notice: 0.55,
    notices: [{ time: "2026-11-12T22:01:00.000Z", gain: 600 }],
    warnings: [
      { time: "2026-11-12T22:05:00.000Z", gain: 1200 },
      { time: "2026-11-12T22:08:00.000Z", gain: 1600 },
    ],
  } as const;

  await mkdir(project.resolve(".ai/stats/session"), { recursive: true });

  await writeFile(
    project.resolve(".ai/stats/session/agent.thoroughness.json"),
    JSON.stringify({
      ...thoroughness,
      start: 500,
      opened: 0,
      noticed: true,
      scanned: 0,
    }),
  );

  await recordClaudeRun(directory, run, project.resolve("agent.jsonl"), {
    parseIssue,
  });

  const runs = await readAgentRuns(directory);

  expect(runs).toEqual([
    {
      ...run,
      stops: 1,
      thoroughness,
    },
  ]);

  expect(formatAgentRuns(runs, await readModelFacts(), new Map())).toMatch(
    /\| agent \|.*\| standard \| 1k \| 1 \| 2 \| [\d.?]+ \|/u,
  );
});

test("records a run without the thoroughness state it cannot read, naming its file", async () => {
  const { project, directory, run } = await createRecordedProject();

  const state = project.resolve(".ai/stats/session/agent.thoroughness.json");

  await mkdir(project.resolve(".ai/stats/session"), { recursive: true });

  await writeFile(
    state,
    JSON.stringify({
      level: "standard",
      budget: 1000,
      warnings: [],
      start: 0,
      opened: 0,
      scanned: 0,
    }),
  );

  const warnings: string[] = [];

  await recordClaudeRun(directory, run, project.resolve("agent.jsonl"), {
    parseIssue,
    warn(message) {
      warnings.push(message);
    },
  });

  await expect(readAgentRuns(directory)).resolves.toEqual([
    { ...run, stops: 1 },
  ]);

  expect(warnings).toEqual([
    `${state}: recorded the run without its thoroughness: Thoroughness state: limit must be a number`,
  ]);
});

test("a stop records the same issue whichever form its brief used", async () => {
  const forms = ["12", "#12", "tool.12", "acme/tool#12", "gone.12"];

  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/tool"}',
    ".config/metalbrain.mjs": 'export default { github: { repository: "acme/tool", repositories: { tool: "acme/tool" } } };',
    ...Object.fromEntries(
      forms.map((form, index) => {
        const brief = {
          type: "user",
          message: { content: `Issue: ${form}` },
        };

        return [`agent-${index}.jsonl`, `${JSON.stringify(brief)}\n`];
      }),
    ),
  });

  for (const index of forms.keys()) {
    await recordRun(
      claudeHost,
      {
        session_id: "session",
        transcript_path: project.resolve("main.jsonl"),
        agent_id: `a${index}`,
        agent_type: "worker",
        agent_transcript_path: project.resolve(`agent-${index}.jsonl`),
      },
      {
        root: project.root,
        time: 0,
      },
    );
  }

  const runs = await readAgentRuns(project.resolve(".ai/stats"));

  expect(
    Object.fromEntries(runs.map(({ agent, issues }) => [agent, issues])),
  ).toEqual({
    a0: ["acme/tool#12"],
    a1: ["acme/tool#12"],
    a2: ["acme/tool#12"],
    a3: ["acme/tool#12"],
    a4: undefined,
  });
});

test("aggregates runs of several sessions by role, model and day", async () => {
  const tokens = {
    input: 0,
    cacheRead: 0,
    cacheWrite5m: 0,
    cacheWrite1h: 0,
    output: 1000,
  };

  function run(session: string, role: string, model: string, started: string) {
    return {
      runtime: "claude",
      session,
      agent: `${session}-${role}`,
      role,
      stops: 1,
      started,
      turns: 1,
      tools: {},
      models: [
        {
          model,
          tier: "standard",
          calls: 2,
          tokens,
        },
      ],
      startContext: 0,
      peakContext: 0,
    };
  }

  const output = formatAgentAggregate(
    [
      run("first", "worker", "claude-opus-5-5", "2026-11-18T10:00:00.000Z"),
      run("first", "merger", "claude-sonnet-5-5", "2026-11-18T11:00:00.000Z"),
      run("second", "worker", "claude-sonnet-5-5", "2026-11-19T09:00:00.000Z"),
    ],
    await readModelFacts(),
    new Map(),
  );

  expect(output).toMatch(/\| worker \| 2 \| 4 \|/u);

  expect(output).toMatch(/\| merger \| 1 \| 2 \|/u);

  expect(output).toMatch(/\| claude-sonnet-5-5 \| 2 \| 4 \|/u);

  expect(output).toMatch(/\| claude-opus-5-5 \| 1 \| 2 \|/u);

  expect(output).toMatch(/\| 2026-11-18 \| 2 \| 4 \|/u);

  expect(output).toMatch(/\| 2026-11-19 \| 1 \| 2 \|/u);
});

test("attributes a run to its brief lines and hand-back outcome", async () => {
  const brief = "Issue: AUAUST/lib-js-engrenage#809\nIssue: AUAUST/lib-js-toolkit#12\nBacklog: BL-3fa9c1\nBacklog: agents.24\nBacklog: FR-00be01\nBacklog: BL-00be01\nThoroughness: standard\n\nconsultant for plan #800; Backlog: BL-aaaaaa is quoted.";

  const handback = [
    {
      type: "user",
      message: { content: brief },
    },
    {
      type: "assistant",
      message: {
        id: "first",
        model: "claude-opus-5-5",
        content: [
          {
            type: "text",
            text: "Done.",
          },
          {
            type: "tool_use",
            id: "handback",
            name: "SubagentHandback",
            input: { message: "**Thoroughness stop:** half the sites moved." },
          },
        ],
        usage,
      },
    },
  ]
    .map((entry) => JSON.stringify(entry))
    .join("\n");

  const project = createTemporaryProject({ "agent.jsonl": handback });

  const read = await readClaudeTranscript(project.resolve("agent.jsonl"));

  await expect(
    summarizeAgentTask({ agent: "agent" }, read, parseIssue),
  ).resolves.toEqual({
    issues: ["AUAUST/lib-js-engrenage#809", "AUAUST/lib-js-toolkit#12"],
    backlog: ["BL-3fa9c1", "BL-00be01"],
    outcome: "thoroughness",
  });

  await expect(
    summarizeAgentTask(
      {
        agent: "agent",
      },
      {
        brief: "Draft: /x/.ai/issues/a.md\n\ninner parts",
        report: "Scope stop: two issues",
      },
      parseIssue,
    ),
  ).resolves.toEqual({ draft: "/x/.ai/issues/a.md", outcome: "scope" });

  await expect(
    summarizeAgentTask(
      { agent: "agent" },
      { brief: "Thoroughness: scoped", report: "Blocked: which owner?" },
      parseIssue,
    ),
  ).resolves.toEqual({ outcome: "blocked" });

  await expect(
    summarizeAgentTask({ agent: "main" }, { report: "Done." }, parseIssue),
  ).resolves.toEqual({});
});

test.each([
  ["Thoroughness stop: remainder\n\nHalf.", "thoroughness-remainder"],
  ["## Thoroughness stop: split", "thoroughness-split"],
  ["Thoroughness stop: half the sites moved.", "thoroughness"],
])("records the outcome of a report opening %j", async (report, outcome) => {
  await expect(
    summarizeAgentTask({ agent: "agent" }, { report }, parseIssue),
  ).resolves.toEqual({ outcome });
});

test("reads a former run file's issues into one list, its own first", async () => {
  const former = {
    runtime: "claude",
    session: "session",
    agent: "agent",
    role: "worker",
    stops: 1,
    issue: "acme/tool#2",
    carried: ["acme/tool#1"],
    outcome: "thoroughness",
    turns: 1,
    tools: {},
    models: [],
    startContext: 0,
    peakContext: 0,
  };

  const project = createTemporaryProject({
    ".ai/stats/session/agent.json": JSON.stringify(former),
  });

  const { issue, carried, ...run } = former;

  const runs = await readAgentRuns(project.resolve(".ai/stats"));

  expect(runs).toEqual([{ ...run, issues: [issue, ...carried] }]);

  expect(formatAgentRuns(runs, await readModelFacts(), new Map())).toContain(
    "| acme/tool#2, acme/tool#1 |",
  );
});

test("reads a run file recorded before models without pricing its usage", async () => {
  const tokens = {
    input: 1,
    cacheRead: 2,
    cacheWrite5m: 3,
    cacheWrite1h: 4,
    output: 5,
  };

  const former = {
    runtime: "claude",
    session: "session",
    agent: "agent",
    role: "worker",
    stops: 1,
    outcome: "budget",
    budget: {
      level: "standard",
      budget: 120_000,
      warnings: [],
    },
    turns: 7,
    tools: {},
    model: "claude-opus-5-5",
    tokens,
    startContext: 0,
    peakContext: 0,
  };

  const project = createTemporaryProject({
    ".ai/stats/session/agent.json": JSON.stringify(former),
  });

  const { model, tokens: _, budget, ...run } = former;

  const runs = await readAgentRuns(project.resolve(".ai/stats"));

  expect(runs).toEqual([
    {
      ...run,
      outcome: "thoroughness",
      thoroughness: {
        level: "standard",
        limit: 120_000,
        notices: [],
        warnings: [],
      },
      models: [
        {
          model: "unknown",
          tier: "standard",
          calls: 7,
          tokens,
        },
      ],
    },
  ]);

  expect(
    formatAgentAggregate(runs, await readModelFacts(), new Map()),
  ).toContain("| unknown | 1 | 7 | 37.95 | ? |");
});

test("skips the files that are no run file, with one warning for all", async () => {
  const project = createTemporaryProject({
    ".ai/stats/a/one.json": "{",
    ".ai/stats/b/two.json": JSON.stringify({ role: "worker" }),
  });

  const warnings: string[] = [];

  await expect(
    readAgentRuns(project.resolve(".ai/stats"), {
      warn(message) {
        warnings.push(message);
      },
    }),
  ).resolves.toEqual([]);

  expect(warnings).toEqual([
    expect.stringMatching(
      /^Skipped 2 unreadable agent run files; the first: /u,
    ),
  ]);
});

test("records no report for a transcript ending on a tool call", async () => {
  const interrupted = [
    {
      type: "assistant",
      message: {
        id: "first",
        model: "claude-opus-5-5",
        content: [
          {
            type: "text",
            text: "Let me run the tests.",
          },
          {
            type: "tool_use",
            id: "bash",
            name: "Bash",
          },
        ],
        usage,
      },
    },
  ]
    .map((entry) => JSON.stringify(entry))
    .join("\n");

  const project = createTemporaryProject({ "agent.jsonl": interrupted });

  const read = await readClaudeTranscript(project.resolve("agent.jsonl"));

  expect(read.report).toBeUndefined();

  await expect(
    summarizeAgentTask({ agent: "agent" }, read, parseIssue),
  ).resolves.toEqual({
    outcome: "unreported",
  });
});

test("aggregates runs by outcome and by role", async () => {
  function run(agent: string, role: string, task: object) {
    return {
      runtime: "claude",
      session: "session",
      agent,
      role,
      stops: 1,
      turns: 1,
      tools: {},
      models: [],
      startContext: 0,
      peakContext: 0,
      ...task,
    };
  }

  const output = formatAgentOutcomes(
    [
      run("a", "worker", { outcome: "completion" }),
      run("b", "worker", { outcome: "thoroughness" }),
      run("c", "consultant", { outcome: "completion" }),
      run("main", "main", {}),
    ],
    await readModelFacts(),
  );

  expect(output).toMatch(/\| completion \| 2 \|/u);

  expect(output).toMatch(/\| - \| 1 \|/u);

  expect(output).toMatch(/\| consultant: completion \| 1 \|/u);

  expect(output).toMatch(/\| worker: thoroughness \| 1 \|/u);
});

test("attributes each issue a commit names to the latest run briefed on it before the commit", async () => {
  function run(agent: string, started: string, task: object) {
    return {
      runtime: "claude",
      session: "session",
      agent,
      role: "worker",
      stops: 1,
      started,
      turns: 1,
      tools: {},
      models: [],
      startContext: 0,
      peakContext: 0,
      ...task,
    };
  }

  const warned = {
    level: "standard",
    limit: 120_000,
    notices: [],
    warnings: [{ time: "2026-12-01T10:30:00.000Z", gain: 130_000 }],
  } as const;

  const first = run("first", "2026-12-01T10:00:00.000Z", {
    issues: ["acme/tool#1"],
    thoroughness: warned,
  });

  const second = run("second", "2026-12-01T11:00:00.000Z", {
    issues: ["acme/tool#1", "acme/tool#2"],
    thoroughness: { ...warned, warnings: [] },
  });

  const unbriefed = run("unbriefed", "2026-12-01T09:00:00.000Z", {});

  const progress = await readAgentProgress([first, second, unbriefed], () => {
    return Promise.resolve([
      {
        hash: "before",
        authored: "2026-12-01T08:00:00.000Z",
        closes: ["acme/tool#2"],
        towards: [],
      },
      {
        hash: "after",
        authored: "2026-12-01T12:00:00.000Z",
        closes: ["ACME/tool#1"],
        towards: ["acme/tool#2", "acme/tool#3"],
      },
    ]);
  });

  expect([...progress]).toEqual([
    [
      first,
      {
        closes: [],
        towards: [],
        stalled: true,
      },
    ],
    [
      second,
      {
        closes: ["acme/tool#1"],
        towards: ["acme/tool#2"],
        stalled: false,
      },
    ],
  ]);

  const facts = await readModelFacts();

  expect(formatAgentRuns([first, second], facts, progress)).toMatch(
    /\| first \|.*\| stalled \|[\s\S]*\| second \|.*\| closes acme\/tool#1; towards acme\/tool#2 \|/u,
  );

  const aggregate = formatAgentAggregate([first, second], facts, progress);

  expect(aggregate).toMatch(
    /\| within limit \| 1 \| 1 \| 1 \| 0 \| 0 \| - \|/u,
  );

  expect(aggregate).toMatch(/\| past limit \| 1 \| 0 \| 0 \| 1 \| 0 \| - \|/u);
});
