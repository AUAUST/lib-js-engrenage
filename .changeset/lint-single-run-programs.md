---
"@auaust/engrenage": patch
---

- Fix type-aware lint building a second TypeScript program per tsconfig in CLI and CI runs of a project with several environments, keeping it on typescript-eslint's project service so it stays within a CI runner's default Node heap
