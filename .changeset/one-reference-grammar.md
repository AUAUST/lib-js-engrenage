---
"@auaust/engrenage": minor
---

- Change the `metalbrain planning` commands to take every issue reference form: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` and its GitHub URL, and where a draft is taken, `new-<slug>` and `<slug>`
- Change draft manifests to take every issue and draft reference form, unquoted numbers included, and draft titles, bodies, Roadmap gists and `resplit` reasons to take each form with a marker: `#123`, `<owner>/<repo>#123`, its GitHub URL and `#{…}`
- Fix `#{…}` references in Roadmap gists and `resplit` reasons publishing as literal text
- Add a note to `planning issue check` and `publish` on each `#{…}` reference in a code span, which publishes as written
- Change options naming a registered repository to take its short or full name
- Change! `metalbrain planning walk check` to take any issue reference, removing `--repo`
  Migrate: name the repository in the reference: `walk check toolkit.123` instead of `walk check 123 --repo toolkit`
