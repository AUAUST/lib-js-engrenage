import { argument, command, option } from "#nexus/cli";

export default command({
  name: "issue",
  description: "Read published issues and their sub-issue trees, search, comment on and close them, create, claim, check and publish issue drafts, release stale claims, and check published issues.",
  consider: "When reading, drafting or changing a published issue.",
  subcommands: [
    command({
      name: "read",
      description: "Print the path of the issue's cached copy and its gist: title, state, type, labels, fields, parent, sub-issues, blocked-by, comment count, planning logs with their comment files, sections with their lines in the copy, and any local draft; with section or planning log names, print those sections only, a planning log's name printing its comment with its file after any body section of that name; with --comments, print after the gist or sections each comment with its id and the path of its cached file; with --tree, do so for the issue and each open sub-issue at any depth, in tree order, each under its path from the root, printing each closed sub-issue as one line from its parent's copy, unread with everything below it, and each issue's named sections it holds. Serves a copy younger than 5 minutes as is, otherwise refreshes it with conditional requests; never touches `Drafting` or `.ai/issues/`.",
      consider: "Whenever you need an issue's content, sections, comments or sub-issue tree.",
      arguments: [
        argument({
          name: "ref",
          description: "an issue number of the current repository or `<repo>.<n>` of a registered repository, such as `toolkit.124`",
        }),
        argument({
          name: "sections",
          description: "names of the sections or planning logs to print, such as `Context`, `Done when` or `Re-split log`",
          optional: true,
          variadic: true,
        }),
      ],
      options: [
        option({
          name: "comments",
          type: "boolean",
          description: "print the issue's comments, each with its id and file",
          default: false,
        }),
        option({
          name: "tree",
          type: "boolean",
          description: "read the issue's whole sub-issue tree, sub-issues of registered repositories included",
          default: false,
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/read.ts");
      },
    }),
    command({
      name: "search",
      description: "Print one line per issue of the current or a registered repository matching a query in GitHub's issue search syntax, or per issue in the state without one: number, state, type, title, labels, parent and header gist. Searches GitHub on each call, never the cache.",
      consider: "Before filing an issue, to find those already on its subject.",
      arguments: [
        argument({
          name: "query",
          description: "a query in GitHub's issue search syntax, such as `cache in:title label:CLI`; lists every issue in the state without one",
          optional: true,
        }),
      ],
      options: [
        option({
          name: "state",
          type: "string",
          placeholder: "state",
          description: "state of the issues to search",
          choices: ["open", "closed", "all"],
          default: "open",
        }),
        option({
          name: "repo",
          type: "string",
          placeholder: "repo",
          description: "registered short name of the repository to search; defaults to the current one",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/search.ts");
      },
    }),
    command({
      name: "create",
      description: "Write `.ai/issues/new-<slug>.draft.md`, or `<repo>.new-<slug>.draft.md` with --repo, with the type's manifest, each option listed as a comment, and its contract's body skeleton; with --parent, list it in the parent draft's `subIssues`.",
      consider: "When drafting a new issue locally.",
      arguments: [
        argument({
          name: "type",
          description: "the issue type's meaning or GitHub name, in any case, such as `task` or `Task`",
        }),
      ],
      options: [
        option({
          name: "slug",
          type: "string",
          placeholder: "slug",
          description: "a slug holding a letter, with or without the `new-` prefix; defaults to `<type>-<k>` with the first free `k`",
        }),
        option({
          name: "repo",
          type: "string",
          placeholder: "repo",
          description: "registered short name of the repository to create the issue in; defaults to the current one",
        }),
        option({
          name: "parent",
          type: "string",
          placeholder: "ref",
          description: "the parent: a reference (`#123`, `#{new-plan}`, `#{toolkit.new-plan}`), a draft stem (`123`, `new-plan`) or a new draft's slug (`plan`)",
        }),
        option({
          name: "after",
          type: "string",
          placeholder: "ref",
          description: "sibling in the parent's `subIssues` to place it after, as a reference (`#123`, `#{new-plan}`, `#{toolkit.new-plan}`), a draft stem (`123`, `new-plan`) or a new draft's slug (`plan`); defaults to last",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/create.ts");
      },
    }),
    command({
      name: "claim",
      description: "For each published issue, write `.ai/issues/<ref>.md` with the manifest and body as fetched and `.ai/issues/<ref>.draft.md` with its manifest and body, then add `Drafting` to its Blockers when it belongs to the current repository; fails when a draft exists already.",
      consider: "Before editing a published issue, to draft it locally.",
      arguments: [
        argument({
          name: "refs",
          description: "issue numbers of the current repository or `<repo>.<n>` of a registered repository, such as `toolkit.124`",
          variadic: true,
          separator: ",",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/claim.ts");
      },
    }),
    command({
      name: "check",
      description: "Check each ref: a ref with a local draft checks its manifest, its body against its type's contract and its references, without network; any other issue number checks the published issue against the issue contract, reporting its sub-issues and blocking issues as open, closed by an unpushed `Closes` commit of its repository's checkout or closed on GitHub, and the checkout's commits `Towards` it. Exit 1 with one line per finding.",
      consider: "Before working on an issue or publishing a draft, to check it against the issue contract.",
      arguments: [
        argument({
          name: "refs",
          description: "drafts or issues, each as a reference (`#123`, `#{new-plan}`, `#{toolkit.new-plan}`), a draft stem (`123`, `new-plan`) or a new draft's slug (`plan`)",
          variadic: true,
          separator: ",",
        }),
      ],
      options: [
        option({
          name: "for",
          type: "string",
          placeholder: "role",
          description: "who a published issue is checked for",
          choices: ["worker", "debugger"],
          default: "worker",
        }),
        option({
          name: "checkout",
          type: "string",
          placeholder: "checkout",
          description: "checkout whose commits up to `<ref>`, `HEAD` by default, count for its repository's issues, as `<registered short name>=<directory>[@<ref>]`; the current directory counts for its own repository unless a checkout names it; end with `@HEAD` when the directory holds an `@`",
          default: [],
          multiple: true,
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/check.ts");
      },
    }),
    command({
      name: "publish",
      description: "Validate the drafts as a set, merge each claimed issue with its GitHub changes since the claim, create the new issues, then set each issue's title, body, type, labels, fields, state, sub-issues and blocked-by relations, render Plan roadmaps, clear `Drafting`, print each issue's diff and delete its files. Exit 1 with one line per finding, before any write.",
      consider: "Once drafts are ready, to create or update their issues on GitHub.",
      arguments: [
        argument({
          name: "refs",
          description: "drafts, each as a reference (`#123`, `#{new-plan}`, `#{toolkit.new-plan}`), a draft stem (`123`, `new-plan`) or a new draft's slug (`plan`)",
          variadic: true,
          separator: ",",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/publish.ts");
      },
    }),
    command({
      name: "comment",
      description: "Post a comment on a published issue, or with --edit replace one of its comments, by the id `read --comments` prints; then refresh the cached copy of the issue and of each cached issue listing it.",
      consider: "When a finding or decision belongs on a published issue.",
      arguments: [
        argument({
          name: "ref",
          description: "an issue number of the current repository or `<repo>.<n>` of a registered repository, such as `toolkit.124`",
        }),
      ],
      options: [
        option({
          name: "body",
          type: "string",
          placeholder: "text",
          description: "the comment's body",
        }),
        option({
          name: "body-file",
          type: "string",
          placeholder: "file",
          description: "a file holding the comment's body, `-` for stdin",
        }),
        option({
          name: "edit",
          type: "string",
          placeholder: "id",
          description: "id of the issue's comment to replace",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/comment.ts");
      },
    }),
    command({
      name: "close",
      description: "Close a published issue as completed, not planned or duplicate, after posting --comment on it when given; then refresh the cached copy of the issue and of each cached issue listing it. Fails before any request when the issue has a local draft: close it through the draft's `state` instead.",
      consider: "When an issue no commit resolves is done, not planned or a duplicate.",
      arguments: [
        argument({
          name: "ref",
          description: "an issue number of the current repository or `<repo>.<n>` of a registered repository, such as `toolkit.124`",
        }),
      ],
      options: [
        option({
          name: "reason",
          type: "string",
          placeholder: "reason",
          description: "why the issue closes; `duplicate` takes --duplicate-of",
          choices: ["completed", "not planned", "duplicate"],
          default: "completed",
        }),
        option({
          name: "duplicate-of",
          type: "string",
          placeholder: "ref",
          description: "the canonical issue of a duplicate, as an issue number or `<repo>.<n>`",
        }),
        option({
          name: "comment",
          type: "string",
          placeholder: "text",
          description: "a comment to post before closing",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/close.ts");
      },
    }),
    command({
      name: "release",
      description: "For each issue number, remove `Drafting` from its Blockers, keeping its other options; fails when `.ai/issues/<n>.draft.md` exists.",
      consider: "When a claim was abandoned and its draft deleted, to unblock the issue.",
      arguments: [
        argument({
          name: "refs",
          description: "issue numbers",
          variadic: true,
          separator: ",",
        }),
      ],
      action() {
        return import("#bin/metalbrain/planning/issue/actions/release.ts");
      },
    }),
  ],
});
