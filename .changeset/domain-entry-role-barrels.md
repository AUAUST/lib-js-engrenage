---
"@auaust/engrenage": patch
---

- Change the generated entry of a domain without `index.ts` to re-export the barrel of each role with `index` in that domain, such as `export type * from "#modules/d/types"`, instead of listing the role's modules one by one
