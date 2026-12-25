---
"@auaust/engrenage": patch
---

- Add `bin.selfLink`: `false` keeps sync from declaring a package with commands as its own `link:.` dependency, and removes the one it wrote, so its repository runs the commands its dependencies provide
- Fix the repository of `@auaust/metalbrain` running its own source in place of the release it declares
