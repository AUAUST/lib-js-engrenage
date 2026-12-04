---
"@auaust/engrenage": patch
---

- Write in each directory an environment is placed on below a scope root a `tsconfig.json` extending that environment's tsconfig, so tools reading only the nearest `tsconfig.json`, such as esbuild, apply its settings; run `pnpm engrenage sync` to create them
- Leave those `tsconfig.json` files out of a published package's `files`
