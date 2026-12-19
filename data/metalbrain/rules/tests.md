---
title: Tests
description: Write tests that share their setup and assert behavior no run-to-run variation decides.
---

# Tests

- Share each helper, fixture and instance, existing ones included, with every case it serves, unless a case changes state another reads or results depend on case order.
- Assert the contract's behavior through the imported surface, never what a change keeping it could alter.
- Await the effect or control the time the code reads, never a fixed delay.
