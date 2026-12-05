---
"@auaust/engrenage": patch
---

- Keep type-aware lint on typescript-eslint's project service in CLI and CI runs, so linting a project with several environments no longer builds a second TypeScript program per tsconfig and stays within a CI runner's default Node heap
