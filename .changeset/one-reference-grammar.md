---
"@auaust/engrenage": minor
---

- Change the `metalbrain planning` commands to take every issue reference form: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` and its GitHub URL, and where a draft is taken, `new-<slug>` and `<slug>`
- Change options naming a registered repository to take its short or full name
- Change! `metalbrain planning walk check` to take any issue reference, removing `--repo`
  Migrate: name the repository in the reference: `walk check toolkit.123` instead of `walk check 123 --repo toolkit`
