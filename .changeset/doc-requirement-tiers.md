---
"@auaust/engrenage": patch
---

- Add `auaust/doc-required`, reporting at `warn` the undocumented symbols of tiers whose `require` is `warn`
- Report in `auaust/documented` only files whose tier's `require` is `info`, a symbol being user-facing by its tier's `reach`
- Read the `surface` reach as `package` under the `published` trait and `domain` without it
- Report undocumented members of inline options types user-facing functions take, nested ones included
- Skip plain aliases of a list or upstream type, and interface members a documented base member declares
