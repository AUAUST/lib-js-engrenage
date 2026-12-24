import { RequestError } from "@octokit/request-error";
import { beforeEach, expect, test, vi } from "vitest";

import { guardDispatch } from "#metalbrain/claude/checks/operations/guardDispatch.ts";
import { checkIssue } from "#metalbrain/planning/issues/contract/operations/checkIssue.ts";
import { checkDraftFile } from "#metalbrain/planning/issues/drafts/operations/checkDraftFile.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const { claudeHost } = createEngrenageHosts();

vi.mock("#metalbrain/planning/issues/contract/operations/checkIssue.ts", () => {
  return {
    checkIssue: vi.fn(),
  };
});

vi.mock(
  "#metalbrain/planning/issues/api/operations/resolveGithubToken.ts",
  () => {
    return {
      resolveGithubToken: vi.fn(() => Promise.resolve("token")),
    };
  },
);

vi.mock(
  "#metalbrain/planning/issues/drafts/operations/checkDraftFile.ts",
  async (importOriginal) => {
    const actual = await importOriginal<{
      checkDraftFile: typeof checkDraftFile;
    }>();

    return { checkDraftFile: vi.fn(actual.checkDraftFile) };
  },
);

const ready = {
  repository: "o/r",
  findings: [],
  subIssues: [],
  blockedBy: [],
  towards: [],
};

function guard(cwd: string, agent: string, prompt: string, isolation?: string) {
  return guardDispatch(claudeHost, {
    cwd,
    tool_input: {
      subagent_type: agent,
      prompt,
      isolation,
    },
  });
}

function denial(reason: string | RegExp) {
  return {
    decision: "deny",
    reason: expect.stringMatching(reason),
  };
}

beforeEach(() => {
  vi.mocked(checkIssue).mockReset().mockResolvedValue(ready);
});

test.each([
  "Context\nIssue: o/r#1\nThoroughness: scoped",
  "Context\nDraft: /x.draft.md\nThoroughness: scoped",
])(
  "denies a brief naming its issue or draft past the first line: %s",
  async (prompt) => {
    await expect(guard(process.cwd(), "worker", prompt)).resolves.toEqual(
      denial(/move the `(?:Issue|Draft):` line to the first line/),
    );

    expect(checkIssue).not.toHaveBeenCalled();
  },
);

test.each([
  ["Explore", "Find the hook."],
  [
    "worker",
    "Issue: o/r#1\nThoroughness: deep\nQuote `Thoroughness: <level>`.",
  ],
])(
  "denies a %s brief naming no known thoroughness level before any other check",
  async (agent, prompt) => {
    await expect(guard(process.cwd(), agent, prompt)).resolves.toEqual(
      denial(
        "add a `Thoroughness: <level>` line to the brief, after its other `<Name>:` lines, naming one of: scoped, standard",
      ),
    );

    expect(checkIssue).not.toHaveBeenCalled();
  },
);

test("accepts a first-line CRLF brief and bare requests", async () => {
  for (const [agent, prompt] of [
    ["worker", "Issue: o/r#1\r\nThoroughness: scoped\r\nContext"],
    ["debugger", "A direct user failure. Thoroughness: standard."],
    ["worker", "Thoroughness: standard\n\nimplement it"],
  ] as const) {
    await expect(guard(process.cwd(), agent, prompt)).resolves.toBeUndefined();
  }

  expect(checkIssue).toHaveBeenCalledTimes(1);

  expect(checkIssue).toHaveBeenCalledWith(
    {
      repository: "o/r",
      client: expect.anything(),
      contractNames: expect.anything(),
    },
    1,
    "worker",
    {
      dispatch: true,
      checkouts: expect.arrayContaining([
        {
          repository: expect.any(String),
          root: process.cwd(),
          ref: "HEAD",
          listCommits: expect.any(Function),
        },
      ]),
    },
  );
});

test("checks each issue the opening lines name, denying with every one not ready", async () => {
  const brief = "Issue: o/r#1\nIssue: o/other#2\nIssue: o/r#3\nThoroughness: scoped\nContext";

  await expect(
    guard(process.cwd(), "debugger", brief),
  ).resolves.toBeUndefined();

  expect(
    vi.mocked(checkIssue).mock.calls.map(([access, number, role]) => {
      return [access.repository, number, role];
    }),
  ).toEqual([
    ["o/r", 1, "debugger"],
    ["o/other", 2, "debugger"],
    ["o/r", 3, "debugger"],
  ]);

  vi.mocked(checkIssue).mockImplementation((_, number) => {
    return Promise.resolve({
      ...ready,
      findings: number === 1
        ? []
        : [{ rule: "open-section", message: `finding ${number}` }],
    });
  });

  const verdict = await guard(process.cwd(), "worker", brief);

  expect(verdict).toEqual(
    denial(
      /^o\/other#2 is not ready for a worker; .*\n- finding 2\n\no\/r#3 is not ready for a worker; .*\n- finding 3$/,
    ),
  );
});

test("lets a debugger take a worker's issue or draft only beside other work", async () => {
  vi.mocked(checkIssue).mockImplementation((_, number, role) => {
    return Promise.resolve({
      ...ready,
      findings: number === 2 && role === "debugger"
        ? [{ rule: "audience", message: "goes to a worker" }]
        : [],
    });
  });

  await expect(
    guard(
      process.cwd(),
      "debugger",
      "Issue: o/r#1\nIssue: o/r#2\nThoroughness: standard",
    ),
  ).resolves.toBeUndefined();

  await expect(
    guard(
      process.cwd(),
      "debugger",
      "Issue: o/r#2\nBacklog: BL-000000\nThoroughness: standard",
    ),
  ).resolves.toBeUndefined();

  await expect(
    guard(process.cwd(), "debugger", "Issue: o/r#2\nThoroughness: standard"),
  ).resolves.toEqual(denial(/goes to a worker/));

  const draftFindings = (_: unknown, __: string, role: string) => {
    return Promise.resolve(
      role === "debugger"
        ? [{ rule: "audience", message: "goes to a worker" }]
        : [],
    );
  };

  vi.mocked(checkDraftFile)
    .mockImplementationOnce(draftFindings)
    .mockImplementationOnce(draftFindings)
    .mockImplementationOnce(draftFindings);

  await expect(
    guard(
      process.cwd(),
      "debugger",
      "Issue: o/r#2\nDraft: x\nThoroughness: standard",
    ),
  ).resolves.toBeUndefined();

  await expect(
    guard(process.cwd(), "debugger", "Draft: x\nThoroughness: standard"),
  ).resolves.toEqual(denial(/goes to a worker/));
});

test.each([
  [
    "Issue: o/r#1\nThoroughness: scoped\n\nContext\nIssue: o/r#2",
    "move each `Issue:` line among the opening",
  ],
  [
    "Issue: o/r#1\nIssue: two\nThoroughness: scoped",
    "write the line `Issue: two` as a reference to an issue",
  ],
])("denies a brief naming an issue unchecked: %s", async (prompt, reason) => {
  await expect(guard(process.cwd(), "worker", prompt)).resolves.toEqual(
    denial(reason),
  );
});

test("denies an isolated agent a report path its worktree cannot share", async () => {
  const brief = (path: string) => {
    return `Report: ${path}\nThoroughness: scoped\n\nContext`;
  };

  const absolute = `${process.cwd()}/.ai/reports/x.md`;

  for (const path of [absolute, ".ai/reports/../x.md"]) {
    await expect(
      guard(process.cwd(), "analyser", brief(path), "worktree"),
    ).resolves.toEqual(denial("as `Report: .ai/reports/<name>.md`"));
  }

  await expect(
    guard(process.cwd(), "analyser", brief(".ai/reports/x.md"), "worktree"),
  ).resolves.toBeUndefined();

  await expect(
    guard(process.cwd(), "analyser", brief(absolute)),
  ).resolves.toBeUndefined();
});

test("denies a brief whose issue cannot be read, naming the registered repositories on a 404", async () => {
  vi.mocked(checkIssue)
    .mockRejectedValueOnce(
      new RequestError("Not Found", 404, {
        request: {
          method: "GET",
          url: "https://api.github.com",
          headers: {},
        },
      }),
    )
    .mockRejectedValueOnce(new Error("token missing"));

  await expect(
    guard(
      process.cwd(),
      "worker",
      "Issue: o/r#1\nThoroughness: scoped\nContext",
    ),
  ).resolves.toEqual(
    denial(
      /o\/r#1 could not be checked for a worker: Not Found; `o\/r` is not a registered repository: /,
    ),
  );

  await expect(
    guard(
      process.cwd(),
      "worker",
      "Issue: o/r#1\nThoroughness: scoped\nContext",
    ),
  ).resolves.toEqual(denial("token missing"));
});

async function installed(
  github = "{}",
  files: Readonly<Record<string, string>> = {},
) {
  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer"}',
    "engrenage.config.ts": `export default { agents: { preferred: ["claude"] }, github: ${github} };`,
    ...files,
  });

  const config = await loadConfig(project.root);

  return {
    project,
    filesystem: config.context.filesystem,
  };
}

test("passes the checkouts the project links with the local one", async () => {
  const checkout = createCheckout("acme/tool");

  const {
    project,
    filesystem,
  } = await installed('{ repositories: { tool: "acme/tool" } }', {
    ".config/engrenage/links.json": JSON.stringify({
      tool: {
        package: "tool",
        directory: checkout.root,
        installed: "../.pnpm/tool",
      },
    }),
  });

  await filesystem.flush();

  await guard(
    project.root,
    "worker",
    "Issue: o/r#1\nThoroughness: scoped\nContext",
  );

  expect(checkIssue).toHaveBeenCalledWith(expect.anything(), 1, "worker", {
    dispatch: true,
    checkouts: [
      {
        repository: "acme/tool",
        root: checkout.root,
        ref: "HEAD",
        listCommits: expect.any(Function),
      },
    ],
  });
});

test("checks each form of an issue the brief names", async () => {
  const {
    project,
    filesystem,
  } = await installed('{ repositories: { tool: "acme/tool" } }');

  await filesystem.flush();

  await expect(
    guard(
      project.root,
      "worker",
      "Issue: 1\nIssue: #2\nIssue: tool.3\nIssue: https://github.com/o/r/issues/4\nThoroughness: scoped",
    ),
  ).resolves.toBeUndefined();

  expect(
    vi
      .mocked(checkIssue)
      .mock.calls.map(([access, number]) => `${access.repository}#${number}`)
      .toSorted(),
  ).toEqual(["acme/consumer#1", "acme/consumer#2", "acme/tool#3", "o/r#4"]);

  await expect(
    guard(project.root, "worker", "Issue: gone.3\nThoroughness: scoped"),
  ).resolves.toEqual(
    denial("`Issue: gone.3` could not be resolved: Unknown repository `gone`"),
  );
});

test("checks a first-line draft of the checkout, denying its findings or another path", async () => {
  const { project, filesystem } = await installed("{}", {
    ".config/metalbrain/github.json": '{"repositories":{},"organizations":{}}',
    ".ai/issues/new-x.draft.md": "## Compass\n\ng\n",
  });

  await filesystem.flush();

  for (const draft of [
    project.resolve(".ai/issues/new-x.draft.md"),
    "new-x",
    "x",
    "#{new-x}",
  ]) {
    await expect(
      guard(
        project.root,
        "worker",
        `Draft: ${draft}\nThoroughness: scoped\nContext`,
      ),
    ).resolves.toEqual(denial("The draft has no manifest"));
  }

  for (const [draft, reason] of [
    ["y", "No draft at `.*new-y.draft.md`"],
    ["gone.x", "Unknown repository `gone`"],
    [".ai/issues/new-x.draft.md", "is not a draft of this checkout"],
  ] as const) {
    await expect(
      guard(project.root, "worker", `Draft: ${draft}\nThoroughness: scoped`),
    ).resolves.toEqual(denial(reason));
  }

  await expect(
    guard(
      project.root,
      "worker",
      `Draft: ${project.resolve("new-x.draft.md")}\nThoroughness: scoped\nContext`,
    ),
  ).resolves.toEqual(denial("is not a draft of this checkout"));

  expect(checkIssue).not.toHaveBeenCalled();
});
