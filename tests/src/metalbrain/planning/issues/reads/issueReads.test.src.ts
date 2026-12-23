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

import { isNumber } from "@auaust/toolkit";

import { readIssue } from "#metalbrain/planning/issues/reads/operations/readIssue.ts";
import { readIssueTree } from "#metalbrain/planning/issues/reads/operations/readIssueTree.ts";
import { renderIssueGist } from "#metalbrain/planning/issues/reads/utils/renderIssueGist.ts";
import { renderIssueRead } from "#metalbrain/planning/issues/reads/utils/renderIssueRead.ts";
import { renderIssueTree } from "#metalbrain/planning/issues/reads/utils/renderIssueTree.ts";
import { selectIssueSections } from "#metalbrain/planning/issues/reads/utils/selectIssueSections.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";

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

function renderLeaf(title: string) {
  return {
    number: 11,
    title,
    body: "#10 · Context: a leaf\n\n## Done when\n\n- leaf\n",
    state: "open",
    comments: 0,
    sub_issues_summary: { total: 0 },
    issue_dependencies_summary: { total_blocked_by: 0 },
  };
}

let subIssues: (number | object)[];

let routes: Record<string, unknown>;

let comments: { id: number; body: string }[];
let issueBody: string;

let requests: string[];

function respond(path: string): unknown {
  if (path === "/repos/AUAUST/app/issues/10") {
    return {
      number: 10,
      title: "Plan",
      body: issueBody,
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
    return subIssues.map((sub) => {
      return isNumber(sub) ? renderSubIssue(sub) : sub;
    });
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

  if (path in routes) {
    return routes[path];
  }

  throw new Error(`no mock route ${path}`);
}

beforeEach(() => {
  vi.stubEnv("GH_TOKEN", "t");

  subIssues = [11, 12];

  comments = [];

  issueBody = "#1 · Compass: the plan\n\n## Context\n\nc\n\n## Done when\n\n- d\n";

  requests = [];

  routes = {};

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
      dependencies: { "@auaust/toolkit": "1.0.0" },
    }),
    "node_modules/@auaust/toolkit/package.json": JSON.stringify({
      name: "@auaust/toolkit",
      repository: "github:AUAUST/lib-js-toolkit",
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

    const read = await readIssue(await loadPlanningHost(config), "10");

    expect(read.file).toBe(copy);

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "10")).issue,
    ).toEqual(read.issue);

    expect(requests).toEqual([]);

    expect(existsSync(join(root, ".ai/issues"))).toBe(false);
  });

  test("keeps an older copy every conditional request answers 304 for, resetting its age", async () => {
    const { root, config } = await createProject();

    await readIssue(await loadPlanningHost(config), "10");

    const before = readFileSync(join(root, copy), "utf-8");

    age(root);

    requests = [];

    await readIssue(await loadPlanningHost(config), "10");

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

    await readIssue(await loadPlanningHost(config), "10");

    age(root);

    subIssues = [12, 11];

    requests = [];

    const read = await readIssue(await loadPlanningHost(config), "10");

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

    await readIssue(await loadPlanningHost(config), "10");

    age(root);

    subIssues = [12, 11];

    const host = await loadPlanningHost(config);

    const [
      first,
      second,
    ] = await Promise.all([readIssue(host, "10"), readIssue(host, "10")]);

    expect(second.issue).toEqual(first.issue);

    expect(readdirSync(join(root, copyDirectory))).toEqual(["10.md"]);

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "10")).issue,
    ).toEqual(first.issue);

    expect(requests).toEqual([]);
  });

  test("prints the named sections it holds, a deeper heading by its name, and names those it lacks, failing only when it lacks them all", async () => {
    const { config } = await createProject();

    issueBody = `${issueBody}\n## Model\n\n### Vocabulary\n\n- v\n\n### Flow\n\n- f\n`;

    const read = await readIssue(await loadPlanningHost(config), "10");

    expect(selectIssueSections(read, ["Done when", "Vocabulary"])).toBe(
      "## Done when\n\n- d\n\n### Vocabulary\n\n- v",
    );

    expect(selectIssueSections(read, ["Done when", "Tests"])).toBe(
      "## Done when\n\n- d\n\nAUAUST/app#10 has no section `Tests`; its sections: Context, Done when, Model; its logs: none",
    );

    expect(() => selectIssueSections(read, ["Tests"])).toThrow(
      "AUAUST/app#10 has no section `Tests`; its sections: Context, Done when, Model; its logs: none",
    );
  });

  test("prints the gist and the body, leaving out each section past the output limit by name", async () => {
    const { config } = await createProject();

    issueBody = `${issueBody}\n## Model\n\n${"m".repeat(200)}\n`;

    const read = await readIssue(await loadPlanningHost(config), "10");

    const gist = renderIssueGist(read);

    expect(gist).not.toContain(copy);

    expect(gist).toContain("\nsections:\n- Context (3 lines)\n");

    const body = "#1 · Compass: the plan\n\n## Context\n\nc\n\n## Done when\n\n- d";

    expect(
      renderIssueRead(read, {
        sections: [],
        comments: false,
        limit: 10_000,
      }),
    ).toBe(`${gist}\n\n${body}\n\n## Model\n\n${"m".repeat(200)}`);

    expect(
      renderIssueRead(read, {
        sections: [],
        comments: false,
        limit: gist.length + 100,
      }),
    ).toBe(
      `${gist}\n\n${body}\n\nNot printed, to keep the output within the agents' output limit: Model (3 lines); name the sections to print them.`,
    );
  });

  test("prints a planning log's comment by its name after the body section of that name, and lists it in the gist", async () => {
    const { config } = await createProject();

    comments = [
      { id: 1, body: "first" },
      { id: 2, body: "Re-split log\n\n- 2026-12-02 · #12: new" },
    ];

    issueBody = `${issueBody}\n## Re-split log\n\n- 2026-12-01 · #11: old\n`;

    const read = await readIssue(await loadPlanningHost(config), "10");

    expect(selectIssueSections(read, ["Re-split log"])).toBe(
      `## Re-split log\n\n- 2026-12-01 · #11: old\n\n${copyDirectory}/10/comments/2.md\n\nRe-split log\n\n- 2026-12-02 · #12: new`,
    );

    expect(renderIssueGist(read)).toContain("\nlogs:\n- Re-split log\n");
  });

  test("prints the comments after the gist and body, or after the named sections", async () => {
    const { config } = await createProject();

    comments = [{ id: 1, body: "first" }];

    const read = await readIssue(await loadPlanningHost(config), "10");

    const comment = `### 1, ana, 2026-12-02T10:00:00Z\n\n${copyDirectory}/10/comments/1.md\n\nfirst`;

    expect(
      renderIssueRead(read, {
        sections: [],
        comments: true,
        limit: 10_000,
      }),
    ).toBe(
      `${renderIssueGist(read)}\n\n#1 · Compass: the plan\n\n## Context\n\nc\n\n## Done when\n\n- d\n\n${comment}`,
    );

    expect(
      renderIssueRead(read, {
        sections: ["Done when"],
        comments: true,
        limit: 10_000,
      }),
    ).toBe(`## Done when\n\n- d\n\n${comment}`);
  });

  test("removes the file of a comment deleted on GitHub, keeping the others", async () => {
    const { root, config } = await createProject();

    comments = [
      { id: 1, body: "first" },
      { id: 2, body: "second" },
      { id: 3, body: "third" },
    ];

    await readIssue(await loadPlanningHost(config), "10");

    expect(
      readFileSync(join(root, copyDirectory, "10/comments/1.md"), "utf-8"),
    ).toBe("---\nauthor: ana\ncreated: 2026-12-02T10:00:00Z\n---\nfirst");

    age(root);

    comments = [comments[0], comments[2]];

    requests = [];

    const read = await readIssue(await loadPlanningHost(config), "10");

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

    await readIssue(await loadPlanningHost(config), "10");

    age(root);

    comments = [
      { id: 1, body: "edited" },
      { id: 3, body: "third" },
    ];

    const host = await loadPlanningHost(config);

    const [
      first,
      second,
    ] = await Promise.all([readIssue(host, "10"), readIssue(host, "10")]);

    expect(second.comments).toEqual(first.comments);

    expect(listCommentFiles(root)).toEqual(["1.md", "3.md"]);

    requests = [];

    const read = await readIssue(await loadPlanningHost(config), "10");

    expect(requests).toEqual([]);

    expect(read.comments.map(({ body }) => body)).toEqual(["edited", "third"]);
  });

  test("refetches a copy holding its comments in its frontmatter", async () => {
    const { root, config } = await createProject();

    comments = [{ id: 1, body: "first" }];

    await readIssue(await loadPlanningHost(config), "10");

    const content = readFileSync(join(root, copy), "utf-8").replace(
      "comments:\n  - 1",
      "comments:\n  - author: ana\n    created: 2026-12-02T10:00:00Z\n    body: first",
    );

    expect(content).toContain("body: first");

    writeFileSync(join(root, copy), content);

    rmSync(join(root, copyDirectory, "10"), { recursive: true });

    const read = await readIssue(await loadPlanningHost(config), "10");

    expect(read.comments.map(({ id }) => id)).toEqual([1]);

    expect(listCommentFiles(root)).toEqual(["1.md"]);
  });
});

describe("readIssueTree", () => {
  test("prints a closed sub-issue as one line from its parent's copy, requesting nothing for it or below it", async () => {
    const { config } = await createProject();

    subIssues = [11, { ...renderSubIssue(12), state: "closed" }];

    routes = { "/repos/AUAUST/app/issues/11": renderLeaf("Open leaf") };

    const tree = await readIssueTree(await loadPlanningHost(config), "10");

    expect(requests.filter((request) => request.includes("/12"))).toEqual([]);

    expect(renderIssueTree(tree, { sections: ["Done when"], comments: false }))
      .toBe(`10
## Done when

- d

10 › 11
## Done when

- leaf

10 › 12 closed: Issue 12`);
  });

  test("reads a sub-issue of another registered repository from that repository", async () => {
    const { config } = await createProject();

    subIssues = [
      {
        ...renderSubIssue(11),
        repository_url: "https://api.github.com/repos/AUAUST/lib-js-toolkit",
      },
    ];

    routes = {
      "/repos/AUAUST/app/issues/11": renderLeaf("App leaf"),
      "/repos/AUAUST/lib-js-toolkit/issues/11": renderLeaf("Toolkit leaf"),
    };

    const tree = await readIssueTree(await loadPlanningHost(config), "10");

    const [sub] = tree.subIssues;

    expect(sub?.kind === "read" && sub.read.issue.title).toBe("Toolkit leaf");

    expect(sub?.reference).toBe("toolkit.11");

    expect(requests).not.toContain("/repos/AUAUST/app/issues/11 200");
  });
});
