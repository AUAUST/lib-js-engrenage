import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { isString } from "@auaust/toolkit";

import { createCitationPolicy } from "#metalbrain/commands";
import { readIssue } from "#metalbrain/planning/issues/reads/operations/readIssue.ts";
import { closeIssue } from "#metalbrain/planning/issues/writes/operations/closeIssue.ts";
import { commentIssue } from "#metalbrain/planning/issues/writes/operations/commentIssue.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { citeAnything } from "#tests/doubles/citeAnything.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadPlanningHost } from "#tests/helpers/loadPlanningHost.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

const api = "https://api.github.com/repos/AUAUST/app";

interface MockIssue {
  state: "open" | "closed";
  stateReason: string | null;
  subIssues: number[];
  comments: { id: number; body: string }[];
}

let issues: Map<number, MockIssue>;

let requests: string[];

let patches: Record<string, unknown>[];

function createIssue(values: Partial<MockIssue> = {}): MockIssue {
  return {
    state: "open",
    stateReason: null,
    subIssues: [],
    comments: [],
    ...values,
  };
}

function findIssue(number: number) {
  const issue = issues.get(number);

  if (issue === undefined) {
    throw new Error(`no mock issue ${number}`);
  }

  return issue;
}

function renderIssue(number: number) {
  const issue = findIssue(number);

  return {
    id: 1000 + number,
    number,
    title: `Issue ${number}`,
    body: "## Done when\n\n- d\n",
    state: issue.state,
    state_reason: issue.stateReason,
    repository_url: api,
    comments: issue.comments.length,
    sub_issues_summary: { total: issue.subIssues.length },
    issue_dependencies_summary: { total_blocked_by: 0 },
  };
}

function renderComment(number: number, id: number, body: string) {
  return {
    id,
    issue_url: `${api}/issues/${number}`,
    user: { login: "ana" },
    created_at: "2026-12-02T10:00:00Z",
    body,
  };
}

function findComment(id: number) {
  for (const [number, issue] of issues) {
    const comment = issue.comments.find((entry) => entry.id === id);

    if (comment !== undefined) {
      return { number, comment };
    }
  }
}

function respond(
  method: string,
  path: string,
  body: Record<string, unknown>,
): unknown {
  const commentId = /^\/repos\/AUAUST\/app\/issues\/comments\/(\d+)$/.exec(
    path,
  )?.[1];

  if (commentId !== undefined) {
    const found = findComment(Number(commentId));

    if (found === undefined) {
      return new Response(JSON.stringify({ message: "Not Found" }), {
        status: 404,
      });
    }

    if (method === "PATCH") {
      found.comment.body = String(body.body);
    }

    return renderComment(found.number, found.comment.id, found.comment.body);
  }

  const [
    ,
    number = "",
    rest = "",
  ] = /^\/repos\/AUAUST\/app\/issues\/(\d+)(.*)$/.exec(path) ?? [];

  const issue = findIssue(Number(number));

  switch (`${method} ${rest}`) {
    case "GET ": {
      return renderIssue(Number(number));
    }

    case "PATCH ": {
      patches.push(body);

      issue.state = body.state === "closed" ? "closed" : issue.state;

      issue.stateReason = isString(body.state_reason)
        ? body.state_reason
        : issue.stateReason;

      return renderIssue(Number(number));
    }

    case "GET /sub_issues": {
      return issue.subIssues.map(renderIssue);
    }

    case "GET /comments": {
      return issue.comments.map(({ id, body: text }) => {
        return renderComment(Number(number), id, text);
      });
    }

    case "POST /comments": {
      const comment = {
        id: 7000 + issue.comments.length,
        body: String(body.body),
      };

      issue.comments.push(comment);

      return renderComment(Number(number), comment.id, comment.body);
    }

    default: {
      throw new Error(`no mock route ${method} ${path}`);
    }
  }
}

beforeEach(() => {
  vi.stubEnv("GH_TOKEN", "t");

  requests = [];

  patches = [];

  issues = new Map([
    [10, createIssue({ subIssues: [11] })],
    [11, createIssue({ comments: [{ id: 5, body: "first" }] })],
    [12, createIssue()],
  ]);

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const { pathname } = new URL(url);

      const method = init.method ?? "GET";

      requests.push(`${method} ${pathname}`);

      await Promise.resolve();

      const response = respond(
        method,
        pathname,
        isString(init.body) ? JSON.parse(init.body) : {},
      );

      return response instanceof Response ? response : respondJson(response);
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();

  vi.unstubAllGlobals();
});

async function createProject(files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
      repository: "github:AUAUST/app",
    }),
    ...files,
  });

  return loadConfig(project.root);
}

function listWrites() {
  return requests.filter((request) => !request.startsWith("GET "));
}

test("comments and closing comments citing a report file are refused before any request", async () => {
  const config = await createProject();

  const citations = createCitationPolicy(createProjectSource(config));

  const body = "See `.ai/reports/run.md`.";

  const refusal = "11: the comment cites `.ai/reports/run.md`,";

  await expect(
    commentIssue(await loadPlanningHost(config), citations, "11", {
      body,
      edit: undefined,
    }),
  ).rejects.toThrow(refusal);

  await expect(
    closeIssue(await loadPlanningHost(config), citations, "11", {
      reason: "completed",
      duplicateOf: undefined,
      comment: body,
    }),
  ).rejects.toThrow(refusal);

  expect(requests).toEqual([]);
});

describe("closeIssue", () => {
  test("closes as duplicate after its comment, then serves its copy and its cached parent's as closed with no request", async () => {
    const config = await createProject();

    await readIssue(await loadPlanningHost(config), "10");

    await readIssue(await loadPlanningHost(config), "11");

    await closeIssue(await loadPlanningHost(config), citeAnything, "11", {
      reason: "duplicate",
      duplicateOf: "12",
      comment: "Duplicate of #12",
    });

    expect(listWrites()).toEqual([
      "POST /repos/AUAUST/app/issues/11/comments",
      "PATCH /repos/AUAUST/app/issues/11",
    ]);

    expect(patches).toEqual([
      {
        state: "closed",
        state_reason: "duplicate",
        duplicate_issue_id: 1012,
      },
    ]);

    requests = [];

    const closed = await readIssue(await loadPlanningHost(config), "11");

    expect([closed.issue.state, closed.issue.stateReason]).toEqual([
      "closed",
      "duplicate",
    ]);

    expect(closed.comments.map(({ body }) => body)).toEqual([
      "first",
      "Duplicate of #12",
    ]);

    expect(
      (await readIssue(await loadPlanningHost(config), "10")).issue.subIssues,
    ).toEqual([
      {
        repository: "AUAUST/app",
        number: 11,
        state: "closed",
        title: "Issue 11",
      },
    ]);

    expect(requests).toEqual([]);
  });

  test("refuses an issue with a local draft, writing nothing", async () => {
    const config = await createProject({
      ".ai/issues/11.draft.md": "---\ntitle: Issue 11\n---\n",
    });

    await expect(
      closeIssue(await loadPlanningHost(config), citeAnything, "11", {
        reason: "completed",
        duplicateOf: undefined,
        comment: undefined,
      }),
    ).rejects.toThrow(".ai/issues/11.draft.md exists");

    expect(requests).toEqual([]);
  });

  test("refuses --duplicate-of without the duplicate reason, and the duplicate reason without it, before any request", async () => {
    const config = await createProject();

    await expect(
      closeIssue(await loadPlanningHost(config), citeAnything, "11", {
        reason: "completed",
        duplicateOf: "12",
        comment: undefined,
      }),
    ).rejects.toThrow("--duplicate-of takes the `duplicate` reason");

    await expect(
      closeIssue(await loadPlanningHost(config), citeAnything, "11", {
        reason: "duplicate",
        duplicateOf: undefined,
        comment: undefined,
      }),
    ).rejects.toThrow("closing as duplicate takes --duplicate-of");

    expect(requests).toEqual([]);
  });
});

describe("commentIssue", () => {
  test("replaces a comment of the issue, then serves the edited comment with no request", async () => {
    const config = await createProject();

    await readIssue(await loadPlanningHost(config), "11");

    expect(
      await commentIssue(await loadPlanningHost(config), citeAnything, "11", {
        body: "edited",
        edit: 5,
      }),
    ).toEqual({
      location: { repository: "AUAUST/app", number: 11 },
      id: 5,
      edited: true,
      warnings: [],
    });

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "11")).comments.map(
        ({ id, body }) => {
          return [id, body];
        },
      ),
    ).toEqual([[5, "edited"]]);

    expect(requests).toEqual([]);
  });

  test("fails on a comment id another issue holds, writing nothing", async () => {
    const config = await createProject();

    findIssue(12).comments.push({ id: 9, body: "elsewhere" });

    await expect(
      commentIssue(await loadPlanningHost(config), citeAnything, "11", {
        body: "edited",
        edit: 9,
      }),
    ).rejects.toThrow("AUAUST/app#11 holds no comment 9");

    expect(listWrites()).toEqual([]);

    expect(findIssue(12).comments).toEqual([{ id: 9, body: "elsewhere" }]);
  });

  test("posts a comment over the comment word cap with its notice", async () => {
    const config = await createProject();

    await readIssue(await loadPlanningHost(config), "11");

    const {
      warnings,
    } = await commentIssue(await loadPlanningHost(config), citeAnything, "11", {
      body: "w ".repeat(151),
      edit: 5,
    });

    expect(warnings).toEqual([
      "11: 151 words, over the comment word cap of 150. Link to where the detail lives or split it; never truncate decisions.",
    ]);
  });
});
