---
"@auaust/engrenage": minor
---

- Add! `engrenage/max-lines-per-test-file`, an error on a test file over 500 lines, blank lines and comments excluded; `limits.testFileLines` sets another figure
  Migrate: split the test files it reports, moving the setup they share to `tests/helpers`, or set `limits.testFileLines` to another figure.
