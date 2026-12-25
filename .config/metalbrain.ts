import { defineMetalbrainConfig } from "#tools/metalbrain/definer";

export default defineMetalbrainConfig.at(import.meta.url)({
  compass: "Engrenage orchestrates projects from around their code: it centralises each project's configuration and syncs everything that shapes, checks and ships that code (dependencies, formatting, linting, type checking, tests, builds, git hooks, CI, agent setup) from opinionated defaults the project can extend. It makes those tools work as one: each fact has a single source, each convention is stated once and dispatched to every tool that applies it, and no two tools conflict.",
  github: {
    labels: {
      Agents: "Agent runtimes: Claude settings, hooks, gates, dispatch, models, efforts.",
      CLI: "Commands, actions and process handling.",
      Configuration: "Config loading, options, sections and definers.",
      Dependencies: "pnpm, dependency policies, peer and bundled dependencies.",
      Documentation: "Public documentation: README, JSDoc and contract docs.",
      Editor: "Editor settings, integrations and JSON Schemas.",
      Extensions: "The extension registry and the surfaces extensions contribute.",
      Formatting: "Formatting conventions and their enforcement: Prettier, editor and synced files.",
      Gate: "The commit and agent gates.",
      Git: "Commit conventions, Git hooks and repository files.",
      Init: "Project initialization steps.",
      Linting: "Lint rules and conventions, other than structure boundaries.",
      Metalbrain: "Instruction content: AGENTS.md sections, rule files and skills.",
      Packaging: "Build outputs, entries and exports, the emitted manifest and bundling.",
      Planning: "The issue contract, drafts, planning commands and the GitHub snapshot.",
      Presets: "Project and platform presets.",
      Release: "Changesets, versions, changelogs and publishing workflows.",
      Structure: "Namespaces, domains, roles, aliases, barrels, project maps and import boundaries.",
      Sync: "Sync targets, synced and generated files.",
      Tests: "The test runner, test selection and the test suites.",
      TypeScript: "tsconfig composition, type checking and declarations.",
    },
  },
});
