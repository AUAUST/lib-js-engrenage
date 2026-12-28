---
"@auaust/engrenage": patch
---

- Fix ESLint, Vite and Vitest processes keeping the engrenage config, `package.json` and tsconfigs they first read: the next lint reads an edited one, and a dev server or watcher restarts on it
- Add `loadConfig.current`, loading the config again when a file it read has changed
