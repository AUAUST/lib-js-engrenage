---
paths:
  - tests/**
  - "**/*.test.*"
---

<!-- @reference @auaust/engrenage/metalbrain/rules/tests.md -->

# Tests

Refines Verification and Project structure › A test of public behavior for test files.

## Not checked by tools

- Reuse the helpers, fixtures and instances existing tests provide before writing new ones, and build each fixture or instance once, shared by every case it can serve, since rebuilding it per case costs run time without testing more. Give a case its own only where sharing cannot work: the case changes state another case reads, or a result would depend on the order cases run in.
- Assert the behavior the tested contract states, through the surface the test imports, an internal module's reached through `.src` included, never what a change keeping that behavior could alter.
- Let nothing that varies between runs decide a result: await the effect itself or control the time the code reads, never wait a fixed delay.

<!-- @end -->
