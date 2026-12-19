---
"@auaust/engrenage": minor
---

- Change the `metalbrain planning` commands to take every issue reference form: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` and its GitHub URL, and where a draft is taken, `new-<slug>` and `<slug>`
- Change draft manifests to take every issue and draft reference form, unquoted numbers included, and draft titles, bodies, Roadmap gists and `resplit` reasons to take each form with a marker: `#123`, `<owner>/<repo>#123`, its GitHub URL and `#{…}`
- Fix `#{…}` references in Roadmap gists and `resplit` reasons publishing as literal text
- Add a note to `planning issue check` and `publish` on each `#{…}` reference in a code span, which publishes as written
- Change agent instructions to name the issue, draft or repository a site takes instead of spelling its reference form
- Change the `Issue:` lines of agent briefs to take every issue reference form, and their `Draft:` lines to take draft references beside the absolute path
- Change backlog `--sites` to take every issue reference form, a bare `123` included when no file has that name
- Fix the check of direct `gh` issue writes reading an issue URL's number in the current repository instead of the URL's
- Fix the draft check refusing a sub-issue whose repository owner is spelled in another case than its parent's
- Change options naming a registered repository to take its short or full name
- Change the commit gate to take every closing keyword of GitHub and every issue reference form: `Fixes: #12` is committed as `Closes #12`, and `closes toolkit.12` as `Closes <owner>/<repo>#12`
- Fix `planning issue check` and `walk check` missing commits that close an issue by any keyword form GitHub reads, another repository's issue included
- Change `github.repositories` to take each repository's GitHub URL beside `owner/repo`
- Change `planning issue check` and `walk check` to print a commit of another repository's checkout as `<owner>/<repo>@<hash>`
- Change! `github.repositories` to refuse a short name holding anything but lowercase letters and digits separated by single hyphens, which no `<short>.123` reference could name; dropping a repository with `false` takes any name
  Migrate: rename the refused key: `lib-js` instead of `lib.js`
- Change! `metalbrain planning walk check` to take any issue reference, removing `--repo`
  Migrate: name the repository in the reference: `walk check toolkit.123` instead of `walk check 123 --repo toolkit`
