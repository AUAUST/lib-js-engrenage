import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig";
import { workflowTimeout } from "#tests/constants";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject";
import { respondJson } from "#tests/utils/respondJson";
import { readIssue } from "#tools/github/issues/reads/operations/readIssue";
import { selectIssueSections } from "#tools/github/issues/reads/utils/selectIssueSections";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

const api = "https://api.github.com/repos/AUAUST/app";

const copyDirectory = "node_modules/.cache/issues/AUAUST/app";

const copy = `${copyDirectory}/10.md`;

function renderSubIssue(number: number) {
  return {
    number,
    title: `Issue ${number}`,
    state: "open",
    repository_url: api,
  };
}

let subIssues: number[];

let comments: { id: number; body: string }[];

let requests: string[];

function respond(path: string): unknown {
  if (path === "/repos/AUAUST/app/issues/10") {
    return {
      number: 10,
      title: "Plan",
      body: "#1 · Compass: the plan\n\n## Context\n\nc\n\n## Done when\n\n- d\n",
      state: "open",
      state_reason: null,
      type: {
        name: "Plan",
      },
      labels: [
        {
          name: "Tooling",
        },
      ],
      issue_field_values: [
        {
          issue_field_name: "Blockers",
          multi_select_options: [{ name: "Drafting" }],
        },
      ],
      parent_issue_url: null,
      comments: comments.length,
      sub_issues_summary: {
        total: subIssues.length,
      },
      issue_dependencies_summary: {
        total_blocked_by: 0,
      },
    };
  }

  if (path === "/repos/AUAUST/app/issues/10/sub_issues") {
    return subIssues.map(renderSubIssue);
  }

  if (path === "/repos/AUAUST/app/issues/10/comments") {
    return comments.map(({ id, body }) => {
      return {
        id,
        user: { login: "ana" },
        created_at: "2026-12-02T10:00:00Z",
        body,
      };
    });
  }

  throw new Error(`no mock route ${path}`);
}

beforeEach(() => {
  vi.stubEnv("GH_TOKEN", "t");

  subIssues = [11, 12];

  comments = [];

  requests = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const { pathname } = new URL(url);

      const json = respond(pathname);

      const etag = `"${btoa(JSON.stringify(json))}"`;

      const matched = new Headers(init.headers).get("if-none-match") === etag;

      requests.push(`${pathname} ${matched ? 304 : 200}`);

      await Promise.resolve();

      return matched
        ? new Response(null, {
            status: 304,
            headers: { etag },
          })
        : respondJson(json, { etag });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();

  vi.unstubAllGlobals();
});

async function createProject() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
      repository: "github:AUAUST/app",
    }),
  });

  return { root: project.root, config: await loadConfig(project.root) };
}

function listCommentFiles(root: string) {
  return readdirSync(join(root, copyDirectory, "10/comments")).toSorted();
}

function age(root: string) {
  const past = new Date(Date.now() - 10 * 60 * 1000);

  utimesSync(join(root, copy), past, past);
}

describe("readIssue", () => {
  test("serves a copy younger than 5 minutes with no request, outside .ai/issues", async () => {
    const { root, config } = await createProject();

    const read = await readIssue(config, "10");

    expect(read.file).toBe(copy);

    requests = [];

    expect((await readIssue(config, "10")).issue).toEqual(read.issue);

    expect(requests).toEqual([]);

    expect(existsSync(join(root, ".ai/issues"))).toBe(false);
  });

  test("keeps an older copy every conditional request answers 304 for, resetting its age", async () => {
    const { root, config } = await createProject();

    await readIssue(config, "10");

    const before = readFileSync(join(root, copy), "utf-8");

    age(root);

    requests = [];

    await readIssue(config, "10");

    expect(requests.toSorted()).toEqual([
      "/repos/AUAUST/app/issues/10 304",
      "/repos/AUAUST/app/issues/10/sub_issues 304",
    ]);

    expect(readFileSync(join(root, copy), "utf-8")).toBe(before);

    expect(Date.now() - statSync(join(root, copy)).mtimeMs).toBeLessThan(
      60_000,
    );
  });

  test("rewrites an older copy whose sub-issue list changed while the issue answers 304", async () => {
    const { root, config } = await createProject();

    await readIssue(config, "10");

    age(root);

    subIssues = [12, 11];

    requests = [];

    const read = await readIssue(config, "10");

    expect(requests.toSorted()).toEqual([
      "/repos/AUAUST/app/issues/10 304",
      "/repos/AUAUST/app/issues/10/sub_issues 200",
    ]);

    expect(read.issue.subIssues.map(({ number }) => number)).toEqual([12, 11]);

    expect(readFileSync(join(root, copy), "utf-8")).toMatch(
      /number: 12[\s\S]*number: 11/,
    );
  });

  test("leaves one complete copy after two concurrent reads of a stale issue", async () => {
    const { root, config } = await createProject();

    await readIssue(config, "10");

    age(root);

    subIssues = [12, 11];

    const [
      first,
      second,
    ] = await Promise.all([readIssue(config, "10"), readIssue(config, "10")]);

    expect(second.issue).toEqual(first.issue);

    expect(readdirSync(join(root, copyDirectory))).toEqual(["10.md"]);

    requests = [];

    expect((await readIssue(config, "10")).issue).toEqual(first.issue);

    expect(requests).toEqual([]);
  });

  test("fails on an unknown section, listing the issue's sections", async () => {
    const { config } = await createProject();

    const read = await readIssue(config, "10");

    expect(selectIssueSections(read, ["Done when"])).toBe(
      "## Done when\n\n- d",
    );

    expect(() => selectIssueSections(read, ["Tests"])).toThrow(
      "AUAUST/app#10 has no section `Tests`; its sections: Context, Done when",
    );
  });

  test("removes the file of a comment deleted on GitHub, keeping the others", async () => {
    const { root, config } = await createProject();

    comments = [
      { id: 1, body: "first" },
      { id: 2, body: "second" },
      { id: 3, body: "third" },
    ];

    await readIssue(config, "10");

    expect(
      readFileSync(join(root, copyDirectory, "10/comments/1.md"), "utf-8"),
    ).toBe("---\nauthor: ana\ncreated: 2026-12-02T10:00:00Z\n---\nfirst");

    age(root);

    comments = [comments[0], comments[2]];

    requests = [];

    const read = await readIssue(config, "10");

    expect(requests).toContain("/repos/AUAUST/app/issues/10/comments 200");

    expect(listCommentFiles(root)).toEqual(["1.md", "3.md"]);

    expect(read.comments.map(({ id, file }) => [id, file])).toEqual([
      [1, `${copyDirectory}/10/comments/1.md`],
      [3, `${copyDirectory}/10/comments/3.md`],
    ]);

    expect(readFileSync(join(root, copy), "utf-8")).not.toContain("first");
  });

  test("leaves the copy and its comment files as one refresh after two concurrent reads of a stale issue", async () => {
    const { root, config } = await createProject();

    comments = [
      { id: 1, body: "first" },
      { id: 2, body: "second" },
    ];

    await readIssue(config, "10");

    age(root);

    comments = [
      { id: 1, body: "edited" },
      { id: 3, body: "third" },
    ];

    const [
      first,
      second,
    ] = await Promise.all([readIssue(config, "10"), readIssue(config, "10")]);

    expect(second.comments).toEqual(first.comments);

    expect(listCommentFiles(root)).toEqual(["1.md", "3.md"]);

    requests = [];

    const read = await readIssue(config, "10");

    expect(requests).toEqual([]);

    expect(read.comments.map(({ body }) => body)).toEqual(["edited", "third"]);
  });

  test("refetches a copy holding its comments in its frontmatter", async () => {
    const { root, config } = await createProject();

    comments = [{ id: 1, body: "first" }];

    await readIssue(config, "10");

    const content = readFileSync(join(root, copy), "utf-8").replace(
      "comments:\n  - 1",
      "comments:\n  - author: ana\n    created: 2026-12-02T10:00:00Z\n    body: first",
    );

    expect(content).toContain("body: first");

    writeFileSync(join(root, copy), content);

    rmSync(join(root, copyDirectory, "10"), { recursive: true });

    const read = await readIssue(config, "10");

    expect(read.comments.map(({ id }) => id)).toEqual([1]);

    expect(listCommentFiles(root)).toEqual(["1.md"]);
  });
});
