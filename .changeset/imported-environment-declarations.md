---
"@auaust/engrenage": patch
---

- Include in each environment's tsconfig the `env.d.ts` of every environment it may import, a workspace dependency's included, at directories its grants reach
- Give a workspace no JSX settings or declarations from a published root it depends on
